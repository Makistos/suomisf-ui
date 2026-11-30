import { createContext, lazy, ReactNode, Suspense, useCallback, useContext, useMemo, useState } from "react";

const FeedbackDialog = lazy(() => import("./feedback-dialog").then(m => ({ default: m.FeedbackDialog })));

interface FeedbackApi { open: () => void }
const FeedbackContext = createContext<FeedbackApi>({ open: () => undefined });

/** Opens the Palaute dialog from anywhere (the main menu); the dialog's code loads on first use. */
export const useFeedback = () => useContext(FeedbackContext);

export const FeedbackProvider = ({ children }: { children: ReactNode }) => {
    const [visible, setVisible] = useState(false);
    const open = useCallback(() => setVisible(true), []);
    const api = useMemo(() => ({ open }), [open]);
    return (
        <FeedbackContext.Provider value={api}>
            {children}
            {/* rendered only while open, so every opening starts empty */}
            {visible && <Suspense fallback={null}><FeedbackDialog onClose={() => setVisible(false)} /></Suspense>}
        </FeedbackContext.Provider>
    );
};
