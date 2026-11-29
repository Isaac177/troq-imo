import { useEffect, useMemo, useState } from 'react';
import type { SessionClient } from '@mungini/session';
import { ownerApi, type MemberView, type PermissionView, type PresetView, type PropertyView } from '@/services/owner/owner.api';
import { listCities, listPropertyGrants, listPropertyOptions, listTeamMembers } from '@/services/team/team.api';
import type { CityView, GrantRow, PropertyGrantView } from '@/types/team/team';

type Options = {
  client: SessionClient;
  ownerId: string;
  canManage: boolean;
  refreshKey: number;
  city: string;
  french: boolean;
  permissionLabels: Record<string, string>;
};

export const useTeamDirectory = ({ client, ownerId, canManage, refreshKey, city, french, permissionLabels }: Options) => {
  const [permissions, setPermissions] = useState<PermissionView[]>([]);
  const [presets, setPresets] = useState<PresetView[]>([]);
  const [grants, setGrants] = useState<PropertyGrantView[]>([]);
  const [properties, setProperties] = useState<PropertyView[]>([]);
  const [memberOptions, setMemberOptions] = useState<MemberView[]>([]);
  const [cities, setCities] = useState<CityView[]>([]);

  useEffect(() => {
    void ownerApi(client).catalog().then((result) => {
      if (result.error) return;
      setPermissions(result.data?.permissions.filter((item) => item.delegable) ?? []);
      setPresets(result.data?.presets.filter((item) => item.audience === 'OWNER') ?? []);
    });
  }, [client]);

  useEffect(() => {
    let active = true;
    void listCities(client).then((result) => {
      if (!active || !result.data) return;
      setCities(result.data);
    });
    return () => {
      active = false;
    };
  }, [client]);

  useEffect(() => {
    if (!ownerId || !canManage) {
      setGrants([]);
      return;
    }
    let active = true;
    void listPropertyGrants(client, ownerId).then((result) => {
      if (!active || !result.data) return;
      setGrants(result.data);
    });
    return () => {
      active = false;
    };
  }, [client, ownerId, canManage, refreshKey]);

  useEffect(() => {
    if (!ownerId || !canManage) {
      setProperties([]);
      setMemberOptions([]);
      return;
    }
    let active = true;
    void Promise.all([listPropertyOptions(client, ownerId), listTeamMembers(client, ownerId)]).then(([propertyResult, memberResult]) => {
      if (!active) return;
      setProperties(propertyResult.data?.items ?? []);
      setMemberOptions(memberResult.data?.items ?? []);
    });
    return () => {
      active = false;
    };
  }, [client, ownerId, canManage, refreshKey]);

  const timeZone = useMemo(() => cities.find((item) => item.code === city)?.timezone ?? 'UTC', [cities, city]);

  const grantsByMember = useMemo(() => {
    const propertyNames = new Map(
      properties.map((property) => {
        const primary = french ? property.nameFr : property.nameEn;
        const fallback = french ? property.nameEn : property.nameFr;
        return [property.id, primary || fallback || property.id];
      }),
    );
    const grouped = new Map<string, Map<string, string[]>>();
    grants.forEach((grant) => {
      const byProperty = grouped.get(grant.userId) ?? new Map<string, string[]>();
      const list = byProperty.get(grant.propertyId) ?? [];
      list.push(grant.permission);
      byProperty.set(grant.propertyId, list);
      grouped.set(grant.userId, byProperty);
    });
    const rows = new Map<string, GrantRow[]>();
    grouped.forEach((byProperty, memberId) => {
      rows.set(
        memberId,
        Array.from(byProperty.entries()).map(([propertyId, names]) => ({
          propertyId,
          propertyName: propertyNames.get(propertyId) ?? propertyId,
          permissions: names.map((name) => ({ name, label: permissionLabels[name] ?? name })),
        })),
      );
    });
    return rows;
  }, [grants, properties, french, permissionLabels]);

  const memberGrants = (memberId: string): GrantRow[] => grantsByMember.get(memberId) ?? [];

  return { permissions, presets, grants, setGrants, properties, memberOptions, timeZone, memberGrants };
};
