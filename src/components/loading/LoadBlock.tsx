import { Suspense, type ReactNode } from "react";
import { BlockSkeleton, type LoaderSize } from "./Skeletons";
import { StagePanel } from "./StagePanel";

type Props<T> = LoaderSize & {
  /** The page step this block's data completes; it also names what the owl is looking up. */
  stage?: string;
  /** Names what the owl is looking up for a block that completes no step of its own, such as a summary of several. */
  waitsFor?: string;
  load: Promise<T>;
  children: (data: T) => ReactNode;
};

/**
 * One streamed block: the owl over the whole block while its data loads, then the content, both the same size, so the
 * page never grows or shrinks as data lands. With `shape`, the content must be that same shape with its data filled in. */
export function LoadBlock<T>({ stage, waitsFor, load, children, ...size }: Props<T>) {
  const fallback = <BlockSkeleton {...size} stage={stage ?? waitsFor} />;
  if ("shape" in size) {
    return (
      <Suspense fallback={fallback}>
        <StagePanel stage={stage} load={load}>
          {children}
        </StagePanel>
      </Suspense>
    );
  }
  const { lead, ...blockSize } = size;
  return (
    <Suspense fallback={fallback}>
      <StagePanel stage={stage} load={load} size={blockSize} lead={lead}>
        {children}
      </StagePanel>
    </Suspense>
  );
}
