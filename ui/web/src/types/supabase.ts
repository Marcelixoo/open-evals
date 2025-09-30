import type { Database } from './auto-generated/supabase-database.types';

export type PublicSchema = Database['public'];
export type TablesMap = PublicSchema['Tables'];
export type TableName = keyof TablesMap;

export type Row<T extends TableName> = TablesMap[T]['Row'];
export type Insert<T extends TableName> = TablesMap[T]['Insert'];
export type Update<T extends TableName> = TablesMap[T]['Update'];

export type FunctionsMap = PublicSchema['Functions'];
export type FunctionName = keyof FunctionsMap;

export type FunctionArgs<T extends FunctionName> = FunctionsMap[T]['Args'];
export type FunctionReturn<T extends FunctionName> = FunctionsMap[T]['Returns'];
export type FunctionRow<T extends FunctionName> =
  FunctionReturn<T> extends Array<infer U> ? U : never;
