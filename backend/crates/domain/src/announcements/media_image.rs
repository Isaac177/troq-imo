use std::io::Cursor;

use image::imageops::FilterType;
use image::metadata::Orientation;
use image::{DynamicImage, ImageDecoder, ImageFormat, ImageReader, Limits};
use sha2::{Digest, Sha256};

use super::media_derivatives::Size;

pub const MAX_INPUT_BYTES: usize = 5 * 1024 * 1024;
const MAX_DIMENSION: u32 = 12_000;
const MAX_DECODE_BYTES: u64 = 256 * 1024 * 1024;
const WEBP_QUALITY: f32 = 80.0;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SourceFormat {
    Png,
    Jpeg,
    WebP,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum MediaIssue {
    Unsupported,
    Corrupt,
}

impl SourceFormat {
    pub fn mime(self) -> &'static str {
        match self {
            Self::Png => "image/png",
            Self::Jpeg => "image/jpeg",
            Self::WebP => "image/webp",
        }
    }

    pub fn extension(self) -> &'static str {
        match self {
            Self::Png => "png",
            Self::Jpeg => "jpg",
            Self::WebP => "webp",
        }
    }

    fn image_format(self) -> ImageFormat {
        match self {
            Self::Png => ImageFormat::Png,
            Self::Jpeg => ImageFormat::Jpeg,
            Self::WebP => ImageFormat::WebP,
        }
    }
}

pub struct Variant {
    pub size: Size,
    pub width: u32,
    pub height: u32,
    pub bytes: Vec<u8>,
}

pub struct Processed {
    pub width: u32,
    pub height: u32,
    pub content_hash: String,
    pub variants: Vec<Variant>,
}

fn sniff(content: &[u8]) -> Option<SourceFormat> {
    if content.starts_with(b"\x89PNG\r\n\x1a\n") {
        Some(SourceFormat::Png)
    } else if content.starts_with(&[0xff, 0xd8, 0xff]) {
        Some(SourceFormat::Jpeg)
    } else if content.len() > 12 && &content[0..4] == b"RIFF" && &content[8..12] == b"WEBP" {
        Some(SourceFormat::WebP)
    } else {
        None
    }
}

pub fn detect(mime_type: &str, content: &[u8]) -> Result<SourceFormat, MediaIssue> {
    let declared = match mime_type {
        "image/png" => SourceFormat::Png,
        "image/jpeg" => SourceFormat::Jpeg,
        "image/webp" => SourceFormat::WebP,
        _ => return Err(MediaIssue::Unsupported),
    };
    match sniff(content) {
        Some(found) if found == declared => Ok(declared),
        _ => Err(MediaIssue::Corrupt),
    }
}

pub fn fit(width: u32, height: u32, edge: u32) -> (u32, u32) {
    let long = width.max(height);
    if long <= edge || long == 0 {
        return (width, height);
    }
    let scale = |side: u32| -> u32 {
        let scaled = (u64::from(side) * u64::from(edge) + u64::from(long) / 2) / u64::from(long);
        scaled.max(1) as u32
    };
    (scale(width), scale(height))
}

pub fn content_hash(content: &[u8]) -> String {
    hex::encode(Sha256::digest(content))
}

fn decode(content: &[u8], format: SourceFormat) -> Result<DynamicImage, MediaIssue> {
    let reader = ImageReader::with_format(Cursor::new(content), format.image_format());
    let mut decoder = reader.into_decoder().map_err(|_| MediaIssue::Corrupt)?;
    let mut limits = Limits::default();
    limits.max_image_width = Some(MAX_DIMENSION);
    limits.max_image_height = Some(MAX_DIMENSION);
    limits.max_alloc = Some(MAX_DECODE_BYTES);
    decoder.set_limits(limits).map_err(|_| MediaIssue::Corrupt)?;
    let orientation = decoder.orientation().unwrap_or(Orientation::NoTransforms);
    let mut image = DynamicImage::from_decoder(decoder).map_err(|_| MediaIssue::Corrupt)?;
    image.apply_orientation(orientation);
    Ok(image)
}

fn encode_webp(image: &DynamicImage, with_alpha: bool) -> Result<Vec<u8>, MediaIssue> {
    let (width, height) = (image.width(), image.height());
    let bytes = if with_alpha {
        let pixels = image.to_rgba8();
        webp::Encoder::from_rgba(pixels.as_raw(), width, height)
            .encode(WEBP_QUALITY)
            .to_vec()
    } else {
        let pixels = image.to_rgb8();
        webp::Encoder::from_rgb(pixels.as_raw(), width, height)
            .encode(WEBP_QUALITY)
            .to_vec()
    };
    if bytes.is_empty() {
        Err(MediaIssue::Corrupt)
    } else {
        Ok(bytes)
    }
}

pub fn process(content: &[u8], format: SourceFormat) -> Result<Processed, MediaIssue> {
    let image = decode(content, format)?;
    let (width, height) = (image.width(), image.height());
    if width == 0 || height == 0 {
        return Err(MediaIssue::Corrupt);
    }
    let with_alpha = image.color().has_alpha();
    let mut encoded: Vec<((u32, u32), Vec<u8>)> = Vec::new();
    let mut variants = Vec::with_capacity(Size::ALL.len());
    for size in Size::ALL {
        let target = fit(width, height, size.edge());
        let bytes = match encoded.iter().find(|(dims, _)| *dims == target) {
            Some((_, bytes)) => bytes.clone(),
            None => {
                let bytes = if target == (width, height) {
                    encode_webp(&image, with_alpha)?
                } else {
                    let resized = image.resize_exact(target.0, target.1, FilterType::Lanczos3);
                    encode_webp(&resized, with_alpha)?
                };
                encoded.push((target, bytes.clone()));
                bytes
            }
        };
        variants.push(Variant { size, width: target.0, height: target.1, bytes });
    }
    Ok(Processed { width, height, content_hash: content_hash(content), variants })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn png(width: u32, height: u32) -> Vec<u8> {
        let image = DynamicImage::new_rgb8(width, height);
        let mut out = Cursor::new(Vec::new());
        image.write_to(&mut out, ImageFormat::Png).unwrap();
        out.into_inner()
    }

    #[test]
    fn fit_never_upscales_and_keeps_the_ratio() {
        assert_eq!(fit(200, 100, 320), (200, 100));
        assert_eq!(fit(4000, 3000, 1600), (1600, 1200));
        assert_eq!(fit(3000, 4000, 640), (480, 640));
        assert_eq!(fit(6000, 100, 320), (320, 5));
        assert_eq!(fit(10_000, 1, 320), (320, 1));
    }

    #[test]
    fn detect_matches_declared_type_and_signature() {
        assert_eq!(detect("image/png", &png(2, 2)), Ok(SourceFormat::Png));
        assert_eq!(detect("image/jpeg", &[0xff, 0xd8, 0xff, 0xe0]), Ok(SourceFormat::Jpeg));
        assert_eq!(detect("image/webp", b"RIFF\x00\x00\x00\x00WEBPVP8 "), Ok(SourceFormat::WebP));
        assert_eq!(detect("image/png", b"%PDF-1.7 padding"), Err(MediaIssue::Corrupt));
        assert_eq!(detect("image/jpeg", &png(2, 2)), Err(MediaIssue::Corrupt));
        assert_eq!(detect("application/pdf", b"%PDF-1.7"), Err(MediaIssue::Unsupported));
        assert_eq!(detect("image/gif", b"GIF89a"), Err(MediaIssue::Unsupported));
    }

    #[test]
    fn corrupt_content_is_rejected() {
        let mut broken = png(64, 64);
        broken.truncate(40);
        assert_eq!(process(&broken, SourceFormat::Png).err(), Some(MediaIssue::Corrupt));
    }

    #[test]
    fn processing_builds_three_webp_derivatives() {
        let processed = process(&png(2000, 1000), SourceFormat::Png).unwrap();
        assert_eq!((processed.width, processed.height), (2000, 1000));
        assert_eq!(processed.content_hash.len(), 64);
        let dims: Vec<(u32, u32)> = processed.variants.iter().map(|item| (item.width, item.height)).collect();
        assert_eq!(dims, [(320, 160), (640, 320), (1600, 800)]);
        for variant in &processed.variants {
            assert_eq!(&variant.bytes[0..4], b"RIFF");
            assert_eq!(&variant.bytes[8..12], b"WEBP");
        }
    }

    #[test]
    fn small_images_keep_their_size_in_every_derivative() {
        let processed = process(&png(200, 100), SourceFormat::Png).unwrap();
        assert!(processed.variants.iter().all(|item| (item.width, item.height) == (200, 100)));
    }

    #[test]
    fn content_hash_is_stable() {
        assert_eq!(content_hash(b"abc"), content_hash(b"abc"));
        assert_ne!(content_hash(b"abc"), content_hash(b"abd"));
    }
}
