import { lazy } from "react";

import ProfilePage from "./profile-page";
import { UsersPage } from "./users-page";
import AdminPage from "@features/admin/routes/admin-page";
import { PageVersionSwitch } from "@components/page-version-switch";
import { ADMIN_PAGE_VERSION_KEY, PROFILE_PAGE_VERSION_KEY, USERS_PAGE_VERSION_KEY } from "@utils/page-version";

// Loaded only when an admin opens them: visitors never download them.
const ProfilePageNew = lazy(() => import("../new/profile-page-new").then(m => ({ default: m.ProfilePageNew })));
const UsersPageNew = lazy(() => import("../new/users-page-new").then(m => ({ default: m.UsersPageNew })));
const AdminPageNew = lazy(() => import("@features/admin/new/admin-page-new").then(m => ({ default: m.AdminPageNew })));

/** /users/:id: the current profile, or for admins who chose it the new one under trial. */
export const ProfilePageSwitch = () => (
    <PageVersionSwitch storageKey={PROFILE_PAGE_VERSION_KEY} pageName="profiilisivu" current={<ProfilePage id={null} />} next={<ProfilePageNew />} />
);
/** /users */
export const UsersPageSwitch = () => (
    <PageVersionSwitch storageKey={USERS_PAGE_VERSION_KEY} pageName="käyttäjäluettelo" current={<UsersPage />} next={<UsersPageNew />} />
);
/** /admin */
export const AdminPageSwitch = () => (
    <PageVersionSwitch storageKey={ADMIN_PAGE_VERSION_KEY} pageName="ylläpitosivu" current={<AdminPage />} next={<AdminPageNew />} />
);
