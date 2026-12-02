# C1 shared packages for schema driven forms, filters and prices

Slice: categories refactor, agent C1. Seeds: not applicable (no data, no backend). Parity rows: none, these are new building blocks.

## packages/types (src/catalog)

Vocabulary const arrays and unions: VALUE_TYPES, REQUIRED_LEVELS, FILTERABLE_KINDS, LISTING_TYPES, PRICE_MODELS, PRICE_PERIODS, CATEGORY_STATUSES, MODERATION_LEVELS, CONTACT_MODES, SELLER_TYPES, LOCATION_PRECISIONS, TRANSLATION_ORIGINS, REGION_LEVELS, ATTRIBUTE_UNITS, VIOLATION_CODES.

Shapes: CategoryNode, CategoryRules, CategorySchemaHeader, CategorySchema, BreadcrumbItem, AttributeDefinition, AttributeGroup, AttributeGroupSection, OptionItem, OptionSets, OptionPage, RangeValue, AttributeValue, AttributeValues, ListingPrice, CardAttribute, ListingCard, CityItem, RegionItem, ValidationViolation, ViolationParams, FilterState, FilterControls, PriceFormValue, PriceModelFormView, PriceFieldErrors.

Nullable server fields are typed `| null` (Rust Option serialised as null).

## packages/utils (src/catalog)

- `formatPrice(price, { locale, translate, showPeriod? })`. translate is the `priceModels` namespace translator (`i18n.getFixedT(lang, 'priceModels')`). Uses formatCdf and formatNumber only.
- `formatAttributeValue(definition, value, { locale, translate, options? })`. translate is the `attributes` namespace translator. Dates dd/mm/yyyy, years ungrouped, booleans via `boolean.yes` and `boolean.no`.
- `validateAttributes({ definitions, values, optionSets, mode })` returns ValidationViolation[]. Also `validateAttributeValue`, `validateNumber`, `validatePrice(price, rules)`, `validateListingCore(input, rules)`, `violationsByKey`.
- `violationMessage(violation, { translate, label?, formatNumber? })`. translate is the `catalogErrors` translator. Looks up `CODE_KIND` first (kind is params.kind in min, max, step, length, range), then `CODE`.
- Effective attribute helpers: sortAttributes, visibleAttributes, isAttributeVisible, groupAttributes, cardAttributeDefinitions, detailAttributeDefinitions, filterableDefinitions, dependentsOf, optionsFor, hasInlineOptions, findOption, optionLabel.
- Form state: applyAttributeValue (dependent reset, cascading), toAttributePayload, missingRequiredKeys.
- Filter query: parseFilterQuery, buildFilterQuery, setSingleFilter, toggleFilterValue, setBooleanFilter, clearAttributeFilter, clearFilterParams, activeFilterCount, filterParamSpecs, rangeParams.
- Price form: changePriceModel, changePricePeriod, priceFormFromPrice, priceFromForm, priceUsesPeriod, EMPTY_PRICE_FORM.
- Category tree: flattenTree, findNode, pathTo, childrenOf, isLeaf.
- createCatalogCopy({ locale, attributes, priceModels }) builds the CatalogCopy used by the ui packages.
- Moved into utils so web and native share them: amount text helpers (displayAmount, normalizeAmountText, separatorsOf) and phone country data (PHONE_COUNTRIES, flagOf, toE164 and others). The ui-web files amountFormat.ts and phoneCountries.ts now re-export them.

Tests: `bun test` in packages/utils, 51 tests.

## packages/hooks (src/catalog)

All fetchers are injected, no API import.

- `useCategoryTree({ fetchTree(city), city, enabled? })` returns tree, flat, loading, error, reload, find(id), pathTo(id), childrenOf(id | null).
- `useCategorySchema({ fetchSchema(categoryId, city), categoryId, city, enabled? })` returns schema, rules, attributes, groups, sections, filterable, cardDefinitions, optionSets, loading, error, reload.
- `useOptionSearch({ fetchOptions(query), optionSet, parentCode?, pageSize?, debounceMs?, enabled? })` returns options, search, setSearch, loading, error, total, hasMore, loadMore. OptionQuery is `{ optionSet, parentCode, q, page, pageSize }`, the fetcher returns OptionPage.
- `useSchemaForm({ schema, initialValues?, extraOptionSets?, onChange? })` returns values, setValue(key, value), setValues, reset(next?), touch(key), visible, sections, optionSets, optionsOf(key), violations (shown), errorFor(key), validateForPublish() (marks submitted, returns all publish violations), isPublishable, hasDraftErrors, missingRequired, dirty, toPayload().
- `useListingFilters({ definitions, query?, initialQuery?, onQueryChange? })` returns the FilterControls (valuesOf, valueOf, setSingle, toggle, setBoolean) plus state, filterable, queryString, activeCount, controls, clearAttribute(definition), clearParams(params), clearAll(). Pass `query` and `onQueryChange` to keep it in the URL (controlled), or omit for internal state.
- `usePriceModelForm({ rules, initial?, onChange? })` returns form, price (ListingPrice or null), violations, allowedModels, allowedPeriods, showAmount, showMax, showPeriod, showUnit, setModel, setCdf, setMaxCdf, setPeriod, setUnit, reset. The return value satisfies PriceModelFormView.

## packages/ui-web (src/attribute-field)

Wrap the tree in `CatalogCopyProvider copy={createCatalogCopy({ locale, attributes: i18n.getFixedT(lang, 'attributes'), priceModels: i18n.getFixedT(lang, 'priceModels') })}`, next to UiCopyProvider (same bridge pattern as useUiCopyBridge).

Components: AttributeField (dispatcher), the fourteen typed fields, AttributeFieldFrame, OptionChip, PriceModelField, AttributeFilterField with EqualsFilterField, MultiFilterField, RangeFilterField, BooleanFilterField, ListingPrice, CardAttributes.

- AttributeField props: definition, value, onChange(value), error? (already translated text), disabled?, id?, options? (resolved by useSchemaForm.optionsOf), selectedLabel?, search?, onSearchChange?, loading? (for large sets with useOptionSearch), dependency? ({ label, selected }), detectCountry?.
- PriceModelField props: view (usePriceModelForm return), unitOptions (SelectOption[] fetched from the API), errors?, disabled?.
- AttributeFilterField props: definition, controls (useListingFilters().controls), options?, counts? (Record of code to facet count).
- ListingPrice props: price, showPeriod?, className?. CardAttributes props: items (ListingCard.cardAttributes), limit?, className?.

## packages/ui-native

Same field set and filters. Needs `NativeThemeProvider colors={...}` (the mobile ThemeColors satisfies NativeThemeColors except it must also provide `success`, already present) and `CatalogCopyProvider`. Extra exports: PickerField, AmountTextInput, FieldFrame, OptionChip. Props mirror ui-web except there is no `id`. Date is a dd/mm/yyyy masked input and phone is a country picker plus digits input, since the app has no native date or phone library.

## packages/i18n (en and fr, wired in both index files)

- `attributes`: choose, chooseFirst({{parent}}), search, noOptions, loadMore, loading, from, to, min, max, yes, no, add, remove, clear, any, selectedCount_one/_other, units.{m2,km,cc,kg,l,hp,gb,inch,hour,year}, boolean.{yes,no}, range.{between,from,upTo}, validation.{maxLength,atLeast,atMost,between,step,invalidFormat,invalidValue}.
- `priceModels`: field.{model,amount,maxAmount,period,unit}, models.*, periods.*, periodSuffix.{HOUR..YEAR,PER_UNIT}, display.{negotiable,from,range,onRequest,free,exchange}, listingTypes.*, units.*.
- `catalogErrors`: one key per code of 28.6, plus ATTRIBUTE_OUT_OF_RANGE_{MIN,MAX,STEP,LENGTH,RANGE}. Params: label, key, min, max, step, maxLength.
- `categories`, `listingForm`, `listingFilters`, `locations`: UI copy for the pickers, wizard, filter panel and area selector.

## Checks

tsc --noEmit clean in types, utils, hooks, ui-web, ui-native, i18n, theme, apps/web, apps/owner (tsconfig.app.json) and apps/admin (tsconfig.app.json). apps/mobile has one error, `expo-clipboard` missing in hooks/common/useRecordNumber.ts, not related to this slice.

## Not verified

Nothing rendered. No 375px, French, dark mode or console check, no native device run, because no app uses the components yet.
