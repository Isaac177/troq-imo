use serde_json::json;

use super::*;

fn def(key: &str, group: &str, position: i32) -> DefinitionRow {
    DefinitionRow {
        key: key.into(),
        group_key: group.into(),
        value_type: ValueType::Integer,
        unit: None,
        option_set: None,
        depends_on_key: None,
        min: Some(0.0),
        max: Some(100.0),
        step: None,
        max_length: None,
        pattern: None,
        filterable: Filterable::Range,
        searchable_weight: 0,
        sortable: false,
        sensitive: false,
        fact: false,
        ai_hint: None,
        position,
        version: 1,
        labels: HashMap::from([("en".to_string(), Label { label: key.to_string(), help: None })]),
    }
}

fn defs(list: &[DefinitionRow]) -> HashMap<String, DefinitionRow> {
    list.iter().map(|d| (d.key.clone(), d.clone())).collect()
}

fn mount(depth: i16, key: Option<&str>, group: Option<&str>, position: i32) -> MountRow {
    MountRow {
        depth,
        attribute_key: key.map(str::to_string),
        group_key: group.map(str::to_string),
        position,
        required: Required::Never,
        show_on_card: false,
        card_position: None,
        show_on_detail: true,
        filter_position: Some(position),
        excluded: false,
        overrides: Overrides::default(),
    }
}

fn keys(specs: &[AttributeSpec]) -> Vec<&str> {
    specs.iter().map(|spec| spec.key.as_str()).collect()
}

#[test]
fn group_mounts_expand_to_members_in_definition_order() {
    let definitions = defs(&[def("b", "g", 20), def("a", "g", 10), def("z", "other", 10)]);
    let specs = resolve(&[mount(1, None, Some("g"), 10)], &definitions);
    assert_eq!(keys(&specs), vec!["a", "b"]);
}

#[test]
fn child_exclusion_removes_an_inherited_attribute_and_remount_restores_it() {
    let definitions = defs(&[def("area", "g", 10), def("rooms", "g", 20)]);
    let mut exclude = mount(2, Some("rooms"), None, 10);
    exclude.excluded = true;
    let specs = resolve(&[mount(1, None, Some("g"), 10), exclude], &definitions);
    assert_eq!(keys(&specs), vec!["area"]);
    let mut again = mount(3, Some("rooms"), None, 10);
    again.required = Required::OnPublish;
    let mut exclude = mount(2, Some("rooms"), None, 10);
    exclude.excluded = true;
    let specs = resolve(&[mount(1, None, Some("g"), 10), exclude, again], &definitions);
    assert_eq!(keys(&specs), vec!["area", "rooms"]);
    assert_eq!(specs[1].required, Required::OnPublish);
}

#[test]
fn attribute_mount_beats_group_mount_at_the_same_depth_and_deeper_beats_shallower() {
    let definitions = defs(&[def("area", "g", 10)]);
    let mut required = mount(1, Some("area"), None, 20);
    required.required = Required::Always;
    let specs = resolve(&[required, mount(1, None, Some("g"), 10)], &definitions);
    assert_eq!(specs.len(), 1);
    assert_eq!(specs[0].required, Required::Always);
    let mut deeper = mount(2, Some("area"), None, 10);
    deeper.required = Required::OnPublish;
    let specs = resolve(&[mount(1, Some("area"), None, 10), deeper], &definitions);
    assert_eq!(specs[0].required, Required::OnPublish);
}

#[test]
fn overrides_change_label_bounds_and_option_set_but_not_key_or_type() {
    let definitions = defs(&[def("capacity", "g", 10)]);
    let mut item = mount(2, Some("capacity"), None, 10);
    item.overrides = Overrides::from_json(&json!({
        "min": 5, "max": 50, "optionSet": "other_set", "label": { "en": "Capacity (litres)", "fr": "Capacité (litres)" }
    }));
    let specs = resolve(&[mount(1, Some("capacity"), None, 10), item], &definitions);
    let spec = &specs[0];
    assert_eq!(spec.key, "capacity");
    assert_eq!(spec.value_type, ValueType::Integer);
    assert_eq!((spec.min, spec.max), (Some(5.0), Some(50.0)));
    assert_eq!(spec.option_set.as_deref(), Some("other_set"));
    assert_eq!(spec.labels["en"].label, "Capacity (litres)");
    assert_eq!(spec.labels["fr"].label, "Capacité (litres)");
}

#[test]
fn cards_are_capped_at_three_and_ranked_by_card_position() {
    let definitions = defs(&[def("a", "g", 10), def("b", "g", 20), def("c", "g", 30), def("d", "g", 40)]);
    let mut mounts = Vec::new();
    for (index, key) in ["a", "b", "c", "d"].iter().enumerate() {
        let mut item = mount(1, Some(key), None, (index as i32 + 1) * 10);
        item.show_on_card = true;
        item.card_position = Some(if *key == "d" { 1 } else { 2 });
        mounts.push(item);
    }
    let specs = resolve(&mounts, &definitions);
    let cards: Vec<(&str, Option<i16>)> = specs.iter().map(|s| (s.key.as_str(), s.card_position)).collect();
    assert_eq!(cards, vec![("a", Some(2)), ("b", Some(3)), ("c", None), ("d", Some(1))]);
    assert!(!specs[2].show_on_card);
}

#[test]
fn filters_follow_depth_then_filter_position_and_skip_unfilterable_attributes() {
    let mut plain = def("plain", "g", 30);
    plain.filterable = Filterable::None;
    let definitions = defs(&[def("a", "g", 10), def("b", "g", 20), plain]);
    let mut deep = mount(2, Some("a"), None, 10);
    deep.filter_position = Some(10);
    let mut shallow = mount(1, Some("b"), None, 10);
    shallow.filter_position = Some(30);
    let plain_mount = mount(1, Some("plain"), None, 20);
    let specs = resolve(&[deep, shallow, plain_mount], &definitions);
    let filters: Vec<(&str, Option<i32>)> = specs.iter().map(|s| (s.key.as_str(), s.filter_position)).collect();
    assert_eq!(filters, vec![("b", Some(10)), ("plain", None), ("a", Some(20))]);
}
