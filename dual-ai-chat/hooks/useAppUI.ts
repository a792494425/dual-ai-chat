import { useState, useRef, useCallback, useEffect, type KeyboardEvent, type MouseEvent as ReactMouseEvent, type RefObject } from 'react';

const MIN_PANEL_PERCENT = 20;
const MAX_PANEL_PERCENT = 80;
const MOBILE_BREAKPOINT_PX = 768;
const KEYBOARD_RESIZE_STEP_PERCENT = 2;

export const useAppUI = (initialChatPanelPercent: number, panelsContainerRef: RefObject<HTMLDivElement | null>) => {
  const [isNotepadFullscreen, setIsNotepadFullscreen] = useState<boolean>(false);
  const [chatPanelWidthPercent, setChatPanelWidthPercent] = useState<number>(initialChatPanelPercent);
  const [currentTotalProcessingTimeMs, setCurrentTotalProcessingTimeMs] = useState<number>(0);
  const [isSettingsDialogOpen, setIsSettingsDialogOpen] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [activeMobileTab, setActiveMobileTab] = useState<'chat' | 'notepad'>('chat');

  const isResizingRef = useRef<boolean>(false);
  const initialMouseXRef = useRef<number>(0);
  const initialChatPanelWidthPercentRef = useRef<number>(0);
  const currentQueryStartTimeRef = useRef<number | null>(null);

  const toggleNotepadFullscreen = useCallback(() => {
    setIsNotepadFullscreen(prev => !prev);
  }, []);

  const openSettingsDialog = useCallback(() => {
    setIsSettingsDialogOpen(true);
  }, []);

  const closeSettingsDialog = useCallback(() => {
    setIsSettingsDialogOpen(false);
  }, []);

  const startProcessingTimer = useCallback(() => {
    currentQueryStartTimeRef.current = performance.now();
    setCurrentTotalProcessingTimeMs(0);
  }, []);

  const stopProcessingTimer = useCallback(() => {
    if (currentQueryStartTimeRef.current !== null) {
      setCurrentTotalProcessingTimeMs(performance.now() - currentQueryStartTimeRef.current);
    }
    currentQueryStartTimeRef.current = null;
  }, []);

  const updateProcessingTimer = useCallback(() => {
    if (currentQueryStartTimeRef.current !== null) {
      setCurrentTotalProcessingTimeMs(performance.now() - currentQueryStartTimeRef.current);
    }
  }, []);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT_PX);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleMouseMoveOnDocument = useCallback((e: MouseEvent) => {
    if (!isResizingRef.current || !panelsContainerRef.current) return;
    const containerWidth = panelsContainerRef.current.offsetWidth;
    if (containerWidth === 0) return;

    const deltaX = e.clientX - initialMouseXRef.current;
    const deltaPercent = (deltaX / containerWidth) * 100;

    let newChatPanelWidthPercent = initialChatPanelWidthPercentRef.current + deltaPercent;

    newChatPanelWidthPercent = Math.max(MIN_PANEL_PERCENT, newChatPanelWidthPercent);
    newChatPanelWidthPercent = Math.min(MAX_PANEL_PERCENT, newChatPanelWidthPercent);

    setChatPanelWidthPercent(newChatPanelWidthPercent);
  }, [panelsContainerRef]);

  const handleMouseUpOnDocument = useCallback(() => {
    isResizingRef.current = false;
    document.removeEventListener('mousemove', handleMouseMoveOnDocument);
    document.removeEventListener('mouseup', handleMouseUpOnDocument);
  }, [handleMouseMoveOnDocument]);

  const handleMouseDownOnResizer = useCallback((e: ReactMouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    isResizingRef.current = true;
    initialMouseXRef.current = e.clientX;
    initialChatPanelWidthPercentRef.current = chatPanelWidthPercent;
    document.addEventListener('mousemove', handleMouseMoveOnDocument);
    document.addEventListener('mouseup', handleMouseUpOnDocument);
  }, [chatPanelWidthPercent, handleMouseMoveOnDocument, handleMouseUpOnDocument]);

  const handleResizerKeyDown = useCallback((e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();

      setChatPanelWidthPercent(prevWidthPercent => {
        let newWidthPercent = prevWidthPercent;
        if (e.key === 'ArrowLeft') {
          newWidthPercent -= KEYBOARD_RESIZE_STEP_PERCENT;
        } else if (e.key === 'ArrowRight') {
          newWidthPercent += KEYBOARD_RESIZE_STEP_PERCENT;
        }

        newWidthPercent = Math.max(MIN_PANEL_PERCENT, newWidthPercent);
        newWidthPercent = Math.min(MAX_PANEL_PERCENT, newWidthPercent);
        return newWidthPercent;
      });
    }
  }, []);

  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleMouseMoveOnDocument);
      document.removeEventListener('mouseup', handleMouseUpOnDocument);
    };
  }, [handleMouseMoveOnDocument, handleMouseUpOnDocument]);


  return {
    isNotepadFullscreen,
    setIsNotepadFullscreen,
    chatPanelWidthPercent,
    setChatPanelWidthPercent,
    currentTotalProcessingTimeMs,
    isSettingsDialogOpen,
    isMobile,
    activeMobileTab,
    setActiveMobileTab,
    toggleNotepadFullscreen,
    handleMouseDownOnResizer,
    handleResizerKeyDown,
    openSettingsDialog,
    closeSettingsDialog,
    startProcessingTimer,
    stopProcessingTimer,
    updateProcessingTimer,
    currentQueryStartTimeRef,
  };
};
