#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Dim {
    OfferKind,
    PropertyType,
    Furnished,
    Condition,
    Water,
    Electricity,
    RoadAccess,
    DocumentType,
    Pets,
    Smoking,
    Neighborhood,
    Bedrooms,
    Bathrooms,
    Rooms,
    Parking,
    Price,
    Area,
    PlotArea,
    Guard,
    Fence,
    Camera,
    FencedPlot,
    VerifiedOwner,
    PostedWithin,
    Amenities,
}

pub const KIND: &str = "o.offer_kind";
pub const PROPERTY_TYPE: &str = "COALESCE(o.property_type, p.property_type)";
pub const FURNISHED: &str = "p.furnished_state";
pub const CONDITION: &str = "p.building_condition";
pub const WATER: &str = "p.water_supply";
pub const ELECTRICITY: &str = "p.electricity_supply";
pub const ROAD_ACCESS: &str = "p.road_access";
pub const DOCUMENT_TYPE: &str = "COALESCE(o.document_type, p.document_type)";
pub const PETS: &str = r#"COALESCE(o.pets_policy, p."petsPolicy")"#;
pub const SMOKING: &str = r#"COALESCE(o.smoking_policy, p."smokingPolicy")"#;
pub const NEIGHBORHOOD: &str = "COALESCE(NULLIF(o.neighborhood, ''), p.neighborhood, '')";
pub const BEDROOMS: &str = "COALESCE(o.bedrooms, p.bedrooms)";
pub const BATHROOMS: &str = "COALESCE(o.bathrooms, p.bathrooms)";
pub const ROOMS: &str = "COALESCE(o.rooms, p.rooms)";
pub const PARKING: &str = "p.parking_spaces";
pub const PRICE: &str = "o.price_cdf";
pub const AREA: &str = "COALESCE(o.area_sqm, p.area_sqm)";
pub const PLOT_AREA: &str = "COALESCE(o.plot_area_sqm, p.plot_area_sqm)";
pub const AMENITIES: &str = "(CASE WHEN o.property_id IS NULL THEN o.amenities ELSE p.amenities END)";
pub const GUARD: &str = "p.has_guard IS TRUE";
pub const FENCE: &str = "p.has_fence IS TRUE";
pub const CAMERA: &str = "p.has_camera IS TRUE";
pub const FENCED_PLOT: &str = "p.fenced_plot IS TRUE";
pub const VERIFIED_OWNER: &str = r#"COALESCE(p."verificationStatus", 'UNVERIFIED') = 'VERIFIED'"#;

pub static TERM_DIMS: [(Dim, &str); 11] = [
    (Dim::OfferKind, KIND),
    (Dim::PropertyType, PROPERTY_TYPE),
    (Dim::Furnished, FURNISHED),
    (Dim::Condition, CONDITION),
    (Dim::Water, WATER),
    (Dim::Electricity, ELECTRICITY),
    (Dim::RoadAccess, ROAD_ACCESS),
    (Dim::DocumentType, DOCUMENT_TYPE),
    (Dim::Pets, PETS),
    (Dim::Smoking, SMOKING),
    (Dim::Neighborhood, NEIGHBORHOOD),
];

pub static THRESHOLD_DIMS: [(Dim, &str); 4] = [
    (Dim::Bedrooms, BEDROOMS),
    (Dim::Bathrooms, BATHROOMS),
    (Dim::Rooms, ROOMS),
    (Dim::Parking, PARKING),
];

pub static FLAG_DIMS: [(Dim, &str, &str); 5] = [
    (Dim::Guard, "guard", GUARD),
    (Dim::Fence, "fence", FENCE),
    (Dim::Camera, "camera", CAMERA),
    (Dim::FencedPlot, "fencedPlot", FENCED_PLOT),
    (Dim::VerifiedOwner, "verifiedOwner", VERIFIED_OWNER),
];

pub const THRESHOLD_STEPS: [i32; 5] = [1, 2, 3, 4, 5];
pub const POSTED_STEPS: [i32; 3] = [1, 7, 30];
