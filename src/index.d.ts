export interface Board { svg: string; count: number }
export interface ColorGroup { label?: string; items: readonly { hex: string; label?: string }[] }
export interface Gradient {
    label?: string;
    type?: 'linear' | 'radial';
    angle?: number;
    stops: readonly (string | { hex: string; offset?: number })[];
}
export interface Typography {
    tag: string; family?: string; size?: string | number; weight?: string | number;
    lineHeight?: string | number; letterSpacing?: string | number; color?: string; sample?: string;
}
export interface Button {
    text?: string; bgColor?: string; textColor?: string; borderRadius?: string | number;
    fontSize?: string | number; fontWeight?: string | number; padding?: string; border?: string;
}
export interface Sections {
    colors?: readonly ColorGroup[];
    gradients?: readonly Gradient[];
    typography?: readonly Typography[];
    fonts?: readonly { family: string; note?: string }[];
    spacing?: readonly { label?: string; px: number }[];
    radius?: readonly (string | number)[];
    shadows?: readonly string[];
    buttons?: readonly Button[];
    icons?: readonly { name?: string; svg: string }[];
}
type Items = Required<Sections>;
type Builder<K extends keyof Items> = (items: Items[K]) => Board;
type Copier<K extends keyof Items> = (items: Items[K]) => Promise<number>;
export const buildColorsSvg: Builder<'colors'>;
export const buildGradientsSvg: Builder<'gradients'>;
export const buildTypographySvg: Builder<'typography'>;
export const buildFontsSvg: Builder<'fonts'>;
export const buildSpacingSvg: Builder<'spacing'>;
export const buildRadiusSvg: Builder<'radius'>;
export const buildShadowsSvg: Builder<'shadows'>;
export const buildButtonsSvg: Builder<'buttons'>;
export const buildIconsSvg: Builder<'icons'>;
export function buildStyleguideSvg(sections?: Sections): Board;
export const copyColorsToClipboard: Copier<'colors'>;
export const copyGradientsToClipboard: Copier<'gradients'>;
export const copyTypographyToClipboard: Copier<'typography'>;
export const copyFontsToClipboard: Copier<'fonts'>;
export const copySpacingToClipboard: Copier<'spacing'>;
export const copyRadiusToClipboard: Copier<'radius'>;
export const copyShadowsToClipboard: Copier<'shadows'>;
export const copyButtonsToClipboard: Copier<'buttons'>;
export const copyIconsToClipboard: Copier<'icons'>;
export function copyStyleguideToClipboard(sections?: Sections): Promise<number>;

export type SvgInput = string | { svg: string; count?: number };
export function copySvgToClipboard(input: SvgInput | PromiseLike<SvgInput>): Promise<number>;
export type SnapshotSource = SVGSVGElement | HTMLCanvasElement | HTMLVideoElement;
export function snapshotToSvg(source: SnapshotSource): Board;
export function copySnapshotToClipboard(source: SnapshotSource): Promise<number>;
