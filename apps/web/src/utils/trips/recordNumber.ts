export const sameRecordNumber = (value: string | null | undefined, query: string | null | undefined) => {
  const left = value?.trim().toLowerCase() ?? '';
  const right = query?.trim().toLowerCase() ?? '';
  return left !== '' && left === right;
};
