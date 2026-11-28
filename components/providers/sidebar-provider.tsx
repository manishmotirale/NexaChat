"use client";
import React, {
  createContext,
  useCallback,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";

interface SidebarContextValue {
  isOpen: boolean;
  toggle: () => void;
  open: () => void;
  close: () => void;
  closeOnMobile: () => void;
}

const SidebarContext = createContext<SidebarContextValue>({
  isOpen: true,
  toggle: () => {},
  open: () => {},
  close: () => {},
  closeOnMobile: () => {},
});

function subscribeToMobile(callback: () => void) {
  const mq = window.matchMedia("(max-width: 767px)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getIsMobileSnapshot() {
  return window.matchMedia("(max-width: 767px)").matches;
}

function getIsMobileServerSnapshot() {
  return false;
}

export const useSidebar = () => useContext(SidebarContext);

export const SidebarProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const isMobile = useSyncExternalStore(
    subscribeToMobile,
    getIsMobileSnapshot,
    getIsMobileServerSnapshot,
  );
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isOpen = isMobile ? mobileOpen : desktopOpen;

  const toggle = useCallback(() => {
    if (isMobile) {
      setMobileOpen((prev) => !prev);
    } else {
      setDesktopOpen((prev) => !prev);
    }
  }, [isMobile]);

  const open = useCallback(() => {
    if (isMobile) {
      setMobileOpen(true);
    } else {
      setDesktopOpen(true);
    }
  }, [isMobile]);

  const close = useCallback(() => {
    if (isMobile) {
      setMobileOpen(false);
    } else {
      setDesktopOpen(false);
    }
  }, [isMobile]);

  const closeOnMobile = useCallback(() => {
    if (isMobile) {
      setMobileOpen(false);
    }
  }, [isMobile]);

  return (
    <SidebarContext.Provider
      value={{ isOpen, toggle, open, close, closeOnMobile }}
    >
      {children}
    </SidebarContext.Provider>
  );
};
