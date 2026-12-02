CREATE TRIGGER categories_revision AFTER INSERT OR UPDATE OR DELETE ON categories FOR EACH STATEMENT EXECUTE FUNCTION catalog_bump_revision();
CREATE TRIGGER category_cities_revision AFTER INSERT OR UPDATE OR DELETE ON category_cities FOR EACH STATEMENT EXECUTE FUNCTION catalog_bump_revision();
CREATE TRIGGER category_translations_revision AFTER INSERT OR UPDATE OR DELETE ON category_translations FOR EACH STATEMENT EXECUTE FUNCTION catalog_bump_revision();
CREATE TRIGGER category_rules_revision AFTER INSERT OR UPDATE OR DELETE ON category_rules FOR EACH STATEMENT EXECUTE FUNCTION catalog_bump_revision();
CREATE TRIGGER category_rule_translations_revision AFTER INSERT OR UPDATE OR DELETE ON category_rule_translations FOR EACH STATEMENT EXECUTE FUNCTION catalog_bump_revision();
CREATE TRIGGER option_sets_revision AFTER INSERT OR UPDATE OR DELETE ON option_sets FOR EACH STATEMENT EXECUTE FUNCTION catalog_bump_revision();
CREATE TRIGGER options_revision AFTER INSERT OR UPDATE OR DELETE ON options FOR EACH STATEMENT EXECUTE FUNCTION catalog_bump_revision();
CREATE TRIGGER option_translations_revision AFTER INSERT OR UPDATE OR DELETE ON option_translations FOR EACH STATEMENT EXECUTE FUNCTION catalog_bump_revision();
CREATE TRIGGER attribute_groups_revision AFTER INSERT OR UPDATE OR DELETE ON attribute_groups FOR EACH STATEMENT EXECUTE FUNCTION catalog_bump_revision();
CREATE TRIGGER attribute_group_translations_revision AFTER INSERT OR UPDATE OR DELETE ON attribute_group_translations FOR EACH STATEMENT EXECUTE FUNCTION catalog_bump_revision();
CREATE TRIGGER attribute_definitions_revision AFTER INSERT OR UPDATE OR DELETE ON attribute_definitions FOR EACH STATEMENT EXECUTE FUNCTION catalog_bump_revision();
CREATE TRIGGER attribute_translations_revision AFTER INSERT OR UPDATE OR DELETE ON attribute_translations FOR EACH STATEMENT EXECUTE FUNCTION catalog_bump_revision();
CREATE TRIGGER category_attributes_revision AFTER INSERT OR UPDATE OR DELETE ON category_attributes FOR EACH STATEMENT EXECUTE FUNCTION catalog_bump_revision();

ALTER TABLE identity_grants DROP CONSTRAINT identity_grants_scope_type_check;
ALTER TABLE identity_grants DROP CONSTRAINT identity_grants_check;
ALTER TABLE identity_grants ADD CONSTRAINT identity_grants_scope_type_check CHECK (scope_type IN ('PLATFORM', 'OWNER', 'PROPERTY', 'CATEGORY'));
ALTER TABLE identity_grants ADD CONSTRAINT identity_grants_check CHECK (
    (scope_type = 'PLATFORM' AND scope_id IS NULL AND owner_id IS NULL)
    OR (scope_type = 'OWNER' AND scope_id IS NOT NULL AND scope_id = owner_id AND owner_id IS NOT NULL)
    OR (scope_type = 'PROPERTY' AND scope_id IS NOT NULL AND owner_id IS NOT NULL)
    OR (scope_type = 'CATEGORY' AND scope_id IS NOT NULL AND owner_id IS NULL)
);

ALTER TABLE identity_member_overrides DROP CONSTRAINT identity_member_overrides_scope_type_check;
ALTER TABLE identity_member_overrides DROP CONSTRAINT identity_member_overrides_check;
ALTER TABLE identity_member_overrides ADD CONSTRAINT identity_member_overrides_scope_type_check CHECK (scope_type IN ('PLATFORM', 'OWNER', 'PROPERTY', 'CATEGORY'));
ALTER TABLE identity_member_overrides ADD CONSTRAINT identity_member_overrides_check CHECK (
    (scope_type = 'PLATFORM' AND scope_id IS NULL AND owner_id IS NULL)
    OR (scope_type = 'OWNER' AND scope_id IS NOT NULL AND scope_id = owner_id AND owner_id IS NOT NULL)
    OR (scope_type = 'PROPERTY' AND scope_id IS NOT NULL AND owner_id IS NOT NULL)
    OR (scope_type = 'CATEGORY' AND scope_id IS NOT NULL AND owner_id IS NULL)
);

CREATE INDEX identity_grants_category_scope_idx ON identity_grants (scope_id, permission) WHERE scope_type = 'CATEGORY';
