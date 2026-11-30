import { createContext, lazy, ReactNode, Suspense, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getCurrenUser } from "@services/auth-service";
import { feedbackCounts } from "./feedback-api";
import type { FeedbackCounts } from "./types";

const FeedbackDialog = lazy(() => import("./feedback-dialog").then(m => ({ default: m.FeedbackDialog })));

interface FeedbackApi { open: () => void; counts: FeedbackCounts | undefined }
const FeedbackContext = createContext<FeedbackApi>({ open: () => undefined, counts: undefined });

/** Opens the Palaute dialog from anywhere (the main menu), and the counts for the menu; the dialog's code loads on first use. */
export const useFeedback = () => useContext(FeedbackContext);
export const COUNTS_KEY = ["feedback", "counts"] as const;

export const FeedbackProvider = ({ children }: { children: ReactNode }) => {
    const [visible, setVisible] = useState(false);
    const open = useCallback(() => setVisible(true), []);
    const signedIn = useMemo(() => getCurrenUser() !== null, []);
    const location = useLocation();
    // a reply's count for the user menu, an admin's unread count: refreshed on navigation and every 2 minutes, not live
    const { data: counts, refetch } = useQuery({
        queryKey: COUNTS_KEY, queryFn: feedbackCounts, enabled: signedIn, refetchInterval: 120_000, retry: false,
    });
    useEffect(() => { if (signedIn) void refetch(); }, [location.pathname, signedIn, refetch]);
    const api = useMemo(() => ({ open, counts }), [open, counts]);
    return (
        <FeedbackContext.Provider value={api}>
            {children}
            {/* rendered only while open, so every opening starts empty */}
            {visible && <Suspense fallback={null}><FeedbackDialog onClose={() => setVisible(false)} /></Suspense>}
        </FeedbackContext.Provider>
    );
};
