use super::types::EngagementRow;
use super::validators::{DEVICES, EVENT_TYPES, SOURCES};

const IMPRESSION: usize = 0;
const VIEW: usize = 1;
const DWELL: usize = 2;
const GALLERY: usize = 3;
const SCROLL: usize = 4;
const QUALIFIED_DWELL_MS: i32 = 1000;
const ENGAGED_DWELL_MS: i32 = 15_000;
const ENGAGED_PHOTOS: i32 = 3;
const ENGAGED_DEPTH: i32 = 75;
const BOUNCED_DWELL_MS: i32 = 10_000;
const BOUNCED_PHOTOS: i32 = 2;
const BOUNCED_DEPTH: i32 = 50;

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct SessionState {
    values: [Option<i32>; 6],
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Flags {
    pub clicked: bool,
    pub engaged: bool,
    pub bounced: bool,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct EventWrite {
    pub event_type: &'static str,
    pub value: i32,
    pub inserted: bool,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct DailyDelta {
    pub event_type: &'static str,
    pub event_count: i64,
    pub unique_visitors: i64,
    pub value_sum: i64,
    pub qualified_count: i64,
    pub qualified_value_sum: i64,
    pub sources: [i64; 5],
    pub devices: [i64; 3],
    pub clicked: i64,
    pub engaged: i64,
    pub bounced: i64,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Plan {
    pub writes: Vec<EventWrite>,
    pub deltas: Vec<DailyDelta>,
}

impl DailyDelta {
    fn empty(event_type: &'static str) -> Self {
        Self {
            event_type,
            event_count: 0,
            unique_visitors: 0,
            value_sum: 0,
            qualified_count: 0,
            qualified_value_sum: 0,
            sources: [0; 5],
            devices: [0; 3],
            clicked: 0,
            engaged: 0,
            bounced: 0,
        }
    }
}

impl SessionState {
    pub fn from_rows(rows: &[(String, i32)]) -> Self {
        let mut state = Self::default();
        for (event_type, value) in rows {
            if let Some(index) = EVENT_TYPES.iter().position(|item| *item == event_type.as_str()) {
                state.values[index] = Some(*value);
            }
        }
        state
    }

    fn apply(mut self, event_type: &str, value: i32) -> Self {
        if let Some(index) = EVENT_TYPES.iter().position(|item| *item == event_type) {
            self.values[index] = Some(self.values[index].map_or(value, |current| current.max(value)));
        }
        self
    }

    fn number(&self, index: usize) -> i32 {
        self.values[index].unwrap_or(0)
    }

    pub fn flags(&self) -> Flags {
        let viewed = self.values[VIEW].is_some();
        let impressed = self.values[IMPRESSION].is_some();
        let dwell = self.number(DWELL);
        let photos = self.number(GALLERY);
        let depth = self.number(SCROLL);
        Flags {
            clicked: impressed && viewed,
            engaged: viewed && (dwell >= ENGAGED_DWELL_MS || photos >= ENGAGED_PHOTOS || depth >= ENGAGED_DEPTH),
            bounced: viewed && dwell < BOUNCED_DWELL_MS && depth < BOUNCED_DEPTH && photos < BOUNCED_PHOTOS,
        }
    }
}

fn qualified(event_type: &str, value: i32) -> bool {
    event_type == "DWELL" && value >= QUALIFIED_DWELL_MS
}

fn step(after: bool, before: bool) -> i64 {
    i64::from(after) - i64::from(before)
}

fn bucket<const N: usize>(allowed: &[&str; N], fallback: usize, picked: Option<&str>) -> [i64; N] {
    let mut counts = [0; N];
    let index = picked.and_then(|value| allowed.iter().position(|item| *item == value)).unwrap_or(fallback);
    counts[index] = 1;
    counts
}

pub fn plan(before: &SessionState, rows: &[EngagementRow], source: Option<&str>, device: Option<&str>) -> Plan {
    let after = rows.iter().fold(*before, |state, row| state.apply(row.event_type, row.value));
    let mut writes = Vec::new();
    let mut deltas = Vec::new();
    for (index, event_type) in EVENT_TYPES.iter().copied().enumerate() {
        let (Some(new), old) = (after.values[index], before.values[index]) else {
            continue;
        };
        let inserted = old.is_none();
        if !inserted && old == Some(new) {
            continue;
        }
        writes.push(EventWrite { event_type, value: new, inserted });
        let mut delta = DailyDelta::empty(event_type);
        if inserted {
            delta.event_count = 1;
            delta.sources = bucket(&SOURCES, 1, source);
            delta.devices = bucket(&DEVICES, 2, device);
        }
        let old_value = old.unwrap_or(0);
        let was_qualified = old.is_some_and(|value| qualified(event_type, value));
        let is_qualified = qualified(event_type, new);
        delta.value_sum = i64::from(new - old_value);
        delta.qualified_count = step(is_qualified, was_qualified);
        delta.qualified_value_sum = if is_qualified { i64::from(new) } else { 0 } - if was_qualified { i64::from(old_value) } else { 0 };
        deltas.push(delta);
    }
    let (earlier, later) = (before.flags(), after.flags());
    let clicked = step(later.clicked, earlier.clicked);
    let engaged = step(later.engaged, earlier.engaged);
    let bounced = step(later.bounced, earlier.bounced);
    if clicked != 0 || engaged != 0 || bounced != 0 {
        let position = match deltas.iter().position(|delta| delta.event_type == EVENT_TYPES[VIEW]) {
            Some(position) => position,
            None => {
                deltas.push(DailyDelta::empty(EVENT_TYPES[VIEW]));
                deltas.sort_by_key(|delta| EVENT_TYPES.iter().position(|item| *item == delta.event_type));
                deltas.iter().position(|delta| delta.event_type == EVENT_TYPES[VIEW]).unwrap_or(0)
            }
        };
        let view = &mut deltas[position];
        view.clicked = clicked;
        view.engaged = engaged;
        view.bounced = bounced;
    }
    Plan { writes, deltas }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn row(event_type: &'static str, value: i32) -> EngagementRow {
        EngagementRow { event_type, value }
    }

    fn find<'a>(plan: &'a Plan, event_type: &str) -> &'a DailyDelta {
        plan.deltas.iter().find(|delta| delta.event_type == event_type).unwrap()
    }

    #[test]
    fn first_view_is_a_bounced_session() {
        let plan = plan(&SessionState::default(), &[row("VIEW", 0)], Some("SEARCH"), Some("MOBILE"));
        assert_eq!(plan.writes.len(), 1);
        let view = find(&plan, "VIEW");
        assert_eq!(view.event_count, 1);
        assert_eq!(view.bounced, 1);
        assert_eq!(view.engaged, 0);
        assert_eq!(view.sources, [1, 0, 0, 0, 0]);
        assert_eq!(view.devices, [1, 0, 0]);
    }

    #[test]
    fn missing_source_and_device_fall_back() {
        let plan = plan(&SessionState::default(), &[row("IMPRESSION", 0)], None, None);
        let impression = find(&plan, "IMPRESSION");
        assert_eq!(impression.sources, [0, 1, 0, 0, 0]);
        assert_eq!(impression.devices, [0, 0, 1]);
        assert_eq!(impression.clicked, 0);
    }

    #[test]
    fn impression_then_view_counts_a_click() {
        let before = SessionState::from_rows(&[("IMPRESSION".to_string(), 0)]);
        let plan = plan(&before, &[row("VIEW", 0)], None, None);
        assert_eq!(find(&plan, "VIEW").clicked, 1);
    }

    #[test]
    fn dwell_moves_a_session_from_bounced_to_engaged() {
        let before = SessionState::from_rows(&[("VIEW".to_string(), 0)]);
        let plan = plan(&before, &[row("DWELL", 20_000)], Some("SEARCH"), None);
        let dwell = find(&plan, "DWELL");
        assert_eq!(dwell.event_count, 1);
        assert_eq!(dwell.value_sum, 20_000);
        assert_eq!(dwell.qualified_count, 1);
        assert_eq!(dwell.qualified_value_sum, 20_000);
        let view = find(&plan, "VIEW");
        assert_eq!(view.event_count, 0);
        assert_eq!(view.engaged, 1);
        assert_eq!(view.bounced, -1);
        assert_eq!(plan.writes.len(), 1);
    }

    #[test]
    fn dwell_update_counts_only_the_difference() {
        let before = SessionState::from_rows(&[("VIEW".to_string(), 0), ("DWELL".to_string(), 4000)]);
        let plan = plan(&before, &[row("DWELL", 9000)], None, None);
        let dwell = find(&plan, "DWELL");
        assert_eq!(dwell.event_count, 0);
        assert_eq!(dwell.value_sum, 5000);
        assert_eq!(dwell.qualified_count, 0);
        assert_eq!(dwell.qualified_value_sum, 5000);
        assert_eq!(dwell.sources, [0; 5]);
    }

    #[test]
    fn short_dwell_becomes_qualified_after_one_second() {
        let before = SessionState::from_rows(&[("DWELL".to_string(), 500)]);
        let plan = plan(&before, &[row("DWELL", 1500)], None, None);
        let dwell = find(&plan, "DWELL");
        assert_eq!(dwell.qualified_count, 1);
        assert_eq!(dwell.qualified_value_sum, 1500);
    }

    #[test]
    fn lower_values_never_decrease_and_write_nothing() {
        let before = SessionState::from_rows(&[("VIEW".to_string(), 0), ("SCROLL".to_string(), 80)]);
        let plan = plan(&before, &[row("SCROLL", 30), row("VIEW", 0)], None, None);
        assert!(plan.writes.is_empty());
        assert!(plan.deltas.is_empty());
    }

    #[test]
    fn duplicate_events_in_one_request_collapse() {
        let plan = plan(&SessionState::default(), &[row("GALLERY", 2), row("GALLERY", 5)], None, None);
        assert_eq!(plan.writes.len(), 1);
        assert_eq!(plan.writes[0].value, 5);
        assert_eq!(find(&plan, "GALLERY").value_sum, 5);
        assert_eq!(find(&plan, "GALLERY").event_count, 1);
    }

    #[test]
    fn deltas_follow_the_canonical_event_order() {
        let plan = plan(&SessionState::default(), &[row("SHARE", 0), row("VIEW", 0), row("IMPRESSION", 0)], None, None);
        let order: Vec<&str> = plan.deltas.iter().map(|delta| delta.event_type).collect();
        assert_eq!(order, ["IMPRESSION", "VIEW", "SHARE"]);
    }

    #[test]
    fn flag_only_change_adds_a_view_delta_in_order() {
        let before = SessionState::from_rows(&[("VIEW".to_string(), 0), ("SHARE".to_string(), 0)]);
        let plan = plan(&before, &[row("GALLERY", 3)], None, None);
        let order: Vec<&str> = plan.deltas.iter().map(|delta| delta.event_type).collect();
        assert_eq!(order, ["VIEW", "GALLERY"]);
        assert_eq!(find(&plan, "VIEW").engaged, 1);
        assert_eq!(find(&plan, "VIEW").bounced, 0);
    }

    #[test]
    fn engaged_session_is_not_bounced() {
        let state = SessionState::from_rows(&[("VIEW".to_string(), 0), ("SCROLL".to_string(), 90)]);
        let flags = state.flags();
        assert!(flags.engaged);
        assert!(!flags.bounced);
    }

    #[test]
    fn session_without_view_has_no_flags() {
        let state = SessionState::from_rows(&[("IMPRESSION".to_string(), 0), ("DWELL".to_string(), 50_000)]);
        assert_eq!(state.flags(), Flags::default());
    }
}
