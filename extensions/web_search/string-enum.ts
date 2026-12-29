import { Type, type TUnsafe } from "typebox";

/**
 * Build a `{ type: "string", enum: [...] }` schema.
 *
 * Some providers (notably Google) do not support `anyOf`/`const` unions, so string
 * unions must be expressed as `enum`. Pi offers `StringEnum` from
 * `@earendil-works/pi-ai`, but its published typings return pi-schema's `Schema<T>`,
 * which TypeBox's `Static` cannot infer (props degrade to `unknown`/`{}`) unless the
 * extension is type-checked against pi's internal extension view. Defining the schema
 * with `Type.Unsafe` keeps both the JSON Schema shape and the literal types.
 */
export function stringEnum<T extends readonly string[]>(
  values: T,
  options?: { description?: string; default?: T[number] },
): TUnsafe<T[number]> {
  return Type.Unsafe<T[number]>({
    type: "string",
    enum: [...values],
    ...(options?.description !== undefined ? { description: options.description } : {}),
    ...(options?.default !== undefined ? { default: options.default } : {}),
  });
}
