export type LayerSettings = {
  name?: string;
  hidden?: boolean;
  locked?: boolean;
  order?: number;
};

export function orderedLayers<T>(objects: Readonly<Record<string, T>>, settings: Readonly<Record<string, LayerSettings>>) {
  return Object.entries(objects).sort(([a], [b]) =>
    (settings[a]?.order ?? Infinity) - (settings[b]?.order ?? Infinity) || 0
  );
}
