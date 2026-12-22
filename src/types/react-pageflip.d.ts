declare module 'react-pageflip' {
  import type { ComponentType, ReactNode, RefAttributes } from 'react';

  export interface PageFlipInstance {
    flipNext: (corner?: 'top' | 'bottom') => void;
    flipPrev: (corner?: 'top' | 'bottom') => void;
    flip: (page: number, corner?: 'top' | 'bottom') => void;
    turnToPage: (page: number) => void;
    getCurrentPageIndex: () => number;
    getPageCount: () => number;
    getOrientation: () => 'portrait' | 'landscape';
  }

  export interface HTMLFlipBookHandle {
    pageFlip: () => PageFlipInstance;
  }

  export interface HTMLFlipBookProps {
    width: number;
    height: number;
    size?: 'fixed' | 'stretch';
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
    drawShadow?: boolean;
    flippingTime?: number;
    usePortrait?: boolean;
    startZIndex?: number;
    autoSize?: boolean;
    maxShadowOpacity?: number;
    showCover?: boolean;
    mobileScrollSupport?: boolean;
    clickEventForward?: boolean;
    useMouseEvents?: boolean;
    swipeDistance?: number;
    showPageCorners?: boolean;
    disableFlipByClick?: boolean;
    startPage?: number;
    className?: string;
    style?: React.CSSProperties;
    onFlip?: (event: { data: number }) => void;
    onChangeOrientation?: (event: { data: 'portrait' | 'landscape' }) => void;
    onChangeState?: (event: { data: 'user_fold' | 'fold_corner' | 'flipping' | 'read' }) => void;
    onInit?: (event: { data: { page: number; mode: 'portrait' | 'landscape' } }) => void;
    children: ReactNode;
  }

  const HTMLFlipBook: ComponentType<HTMLFlipBookProps & RefAttributes<HTMLFlipBookHandle>>;
  export default HTMLFlipBook;
}
