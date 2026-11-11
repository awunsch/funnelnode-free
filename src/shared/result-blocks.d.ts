export type BlockType =
  | 'heading'
  | 'text'
  | 'divider'
  | 'spacer'
  | 'stat'
  | 'iconlist'
  | 'button'
  | 'quote'
  | 'logos'
  | 'image'

export type BlockAlign = 'start' | 'center' | 'end'
export type BlockBox = 'none' | 'outline' | 'filled'

export interface Block extends Record<string, any> {
  id: string
  type: string
  align?: BlockAlign
  boxed?: BlockBox
}

export const BLOCK_TYPES: BlockType[]
export const BLOCK_ALIGN_DEFAULTS: Record<BlockType, BlockAlign>
export const BOXABLE: BlockType[]

export function supportsAlign(type: string): boolean
export function supportsBox(type: string): boolean
export function alignDefault(type: string): BlockAlign
export function blockId(prefix: string): string
export function defaultBlock(type: string): Block

export function splitBody(body: string): Block[]
export function migrateResultConfig(cfg: Record<string, any>): boolean
export function reseedBlockIds(blocks: unknown): void
export function blockTexts(blocks: unknown): string[]
export function blockSummary(block: Record<string, any>): string
export function resultNodeSummary(cfg: Record<string, any> | undefined): string
