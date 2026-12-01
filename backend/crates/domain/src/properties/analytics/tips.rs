use super::types::{AnalyticsBucket, AnalyticsTip, AnalyticsTotals, LiveFacts};

pub struct TipInput<'a> {
    pub current: &'a AnalyticsTotals,
    pub previous: &'a AnalyticsTotals,
    pub devices: &'a [AnalyticsBucket],
    pub hours: &'a [AnalyticsBucket],
    pub live: &'a LiveFacts,
}

const MAX_TIPS: usize = 8;

fn percent(part: i64, whole: i64) -> f64 {
    if whole <= 0 {
        0.0
    } else {
        part as f64 * 100.0 / whole as f64
    }
}

fn tip(code: &str, tone: &str, value: f64) -> AnalyticsTip {
    AnalyticsTip { code: code.to_string(), tone: tone.to_string(), value }
}

fn rank(tone: &str) -> u8 {
    match tone {
        "warn" => 0,
        "info" => 1,
        _ => 2,
    }
}

fn peak_hour(hours: &[AnalyticsBucket]) -> Option<f64> {
    let best = hours.iter().max_by_key(|bucket| bucket.count)?;
    if best.count < 3 {
        return None;
    }
    best.key.parse::<f64>().ok()
}

fn mobile_share(devices: &[AnalyticsBucket], views: i64) -> f64 {
    let mobile = devices.iter().find(|bucket| bucket.key == "MOBILE").map_or(0, |bucket| bucket.count);
    percent(mobile, views)
}

pub fn build(input: &TipInput<'_>) -> Vec<AnalyticsTip> {
    let current = input.current;
    let previous = input.previous;
    let live = input.live;
    let mut tips = Vec::new();
    let click_rate = percent(current.clicked, current.impressions);
    let reach = current.contacts + current.inquiries;
    let bounce_rate = percent(current.bounced, current.views);

    if live.live_count > 0 && current.views == 0 && current.impressions == 0 {
        tips.push(tip("NO_TRAFFIC", "warn", 0.0));
    }
    if current.impressions >= 50 && click_rate < 5.0 {
        tips.push(tip("LOW_CLICK_RATE", "warn", click_rate));
    }
    if current.impressions >= 50 && click_rate >= 15.0 {
        tips.push(tip("STRONG_CLICK_RATE", "good", click_rate));
    }
    if current.views >= 20 && bounce_rate >= 60.0 {
        tips.push(tip("HIGH_BOUNCE", "warn", bounce_rate));
    }
    if current.views >= 20 && current.avg_dwell_seconds < 20.0 {
        tips.push(tip("LOW_DWELL", "warn", current.avg_dwell_seconds));
    }
    if current.views >= 40 && reach == 0 {
        tips.push(tip("NO_CONTACT", "warn", current.views as f64));
    }
    if current.views >= 20 && percent(reach, current.views) >= 5.0 {
        tips.push(tip("GOOD_CONVERSION", "good", percent(reach, current.views)));
    }
    if live.live_count > 0 && live.min_photos < 5 {
        tips.push(tip("FEW_PHOTOS", "warn", live.min_photos as f64));
    }
    if live.live_count > 0 && live.min_description < 200 {
        tips.push(tip("SHORT_DESCRIPTION", "info", live.min_description as f64));
    }
    if live.live_count > 0 && live.days_left >= 0.0 && live.days_left <= 5.0 {
        tips.push(tip("EXPIRING_SOON", "warn", live.days_left.ceil()));
    }
    if current.views >= 20 && mobile_share(input.devices, current.views) >= 70.0 {
        tips.push(tip("MOBILE_HEAVY", "info", mobile_share(input.devices, current.views)));
    }
    if previous.views >= 10 && current.views as f64 >= previous.views as f64 * 1.2 {
        tips.push(tip("GROWTH", "good", percent(current.views - previous.views, previous.views)));
    }
    if previous.views >= 10 && current.views as f64 <= previous.views as f64 * 0.7 {
        tips.push(tip("DECLINE", "warn", percent(previous.views - current.views, previous.views)));
    }
    if current.visitors >= 10 && percent(current.returning_visitors, current.visitors) >= 25.0 {
        tips.push(tip("RETURNING", "good", percent(current.returning_visitors, current.visitors)));
    }
    if let Some(hour) = peak_hour(input.hours) {
        tips.push(tip("PEAK_HOURS", "info", hour));
    }
    tips.sort_by_key(|item| rank(&item.tone));
    tips.truncate(MAX_TIPS);
    tips
}
