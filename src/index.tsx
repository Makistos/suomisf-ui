import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { ProgressSpinner } from 'primereact/progressspinner';
// Self-hosted instead of cdnjs / Google Fonts (see index.html).
import 'primeicons/primeicons.css';
import '@fontsource/roboto-slab/400.css';


import App from './App';
import { GlobalToastProvider } from './components/global-toast';
import { LoadError } from './components/load-error';
import reportWebVitals from './reportWebVitals';
import HomeAlt from './home-alt';
// Admins can switch to the new front page under trial (Shift+U); everyone else gets the current one.
import FrontPageSwitch from './features/front/front-page-switch';

// Every route other than the shell (App) and the landing page (HomeAlt,
// kept eager so first paint has no loading flash) is code-split into its
// own chunk, loaded on demand. Before this the whole app — every stats
// chart, every admin form, every rarely-visited page — shipped in one
// 2.58 MB main bundle regardless of which page a visitor landed on.
const MagazinesPageSwitch = lazy(() => import('./features/magazine/routes/magazine-switches').then(m => ({ default: m.MagazinesPageSwitch })));
const MagazinePageSwitch = lazy(() => import('./features/magazine/routes/magazine-switches').then(m => ({ default: m.MagazinePageSwitch })));
const IssuePageSwitch = lazy(() => import('./features/magazine/routes/magazine-switches').then(m => ({ default: m.IssuePageSwitch })));
const PeoplePageSwitch = lazy(() => import('./features/person/routes/people-page-switch').then(m => ({ default: m.PeoplePageSwitch })));
const PersonPageSwitch = lazy(() => import('./features/person').then(m => ({ default: m.PersonPageSwitch })));
// Admins can switch to the new work page under trial (Shift+U); everyone else gets the current one.
const WorkPageSwitch = lazy(() => import('./features/work').then(m => ({ default: m.WorkPageSwitch })));
const MyFeedbackPage = lazy(() => import('./features/feedback/my-feedback-page').then(m => ({ default: m.MyFeedbackPage })));
const SovituksetPage = lazy(() => import('./features/adaptations/sovitukset-page').then(m => ({ default: m.SovituksetPage })));
const LoginView = lazy(() => import('./features/user/components/login-view'));
const RegisterView = lazy(() => import('./features/user/components/register-view').then(m => ({ default: m.RegisterView })));
const ForgotPasswordView = lazy(() => import('./features/user/components/forgot-password-view').then(m => ({ default: m.ForgotPasswordView })));
const ResetPasswordView = lazy(() => import('./features/user/components/reset-password-view').then(m => ({ default: m.ResetPasswordView })));
const BookseriesPageSwitch = lazy(() => import('./features/bookseries/routes/bookseries-switches').then(m => ({ default: m.BookseriesPageSwitch })));
const PubseriesPageSwitch = lazy(() => import('./features/pubseries/routes/pubseries-switches').then(m => ({ default: m.PubseriesPageSwitch })));
const PublisherPageSwitch = lazy(() => import('./features/publisher/routes/publisher-page-switch').then(m => ({ default: m.PublisherPageSwitch })));
const PublisherListSwitch = lazy(() => import('./features/publisher/routes/publisher-list-switch').then(m => ({ default: m.PublisherListSwitch })));
const BookseriesListSwitch = lazy(() => import('./features/bookseries/routes/bookseries-switches').then(m => ({ default: m.BookseriesListSwitch })));
const PubseriesListSwitch = lazy(() => import('./features/pubseries/routes/pubseries-switches').then(m => ({ default: m.PubseriesListSwitch })));
const ShortIndexSwitch = lazy(() => import('./features/short/routes/short-index-switch').then(m => ({ default: m.ShortIndexSwitch })));
const BookIndexSwitch = lazy(() => import('./features/work/routes/book-index-switch').then(m => ({ default: m.BookIndexSwitch })));
const TagsPageSwitch = lazy(() => import('./features/tag/routes/tags-page-switch').then(m => ({ default: m.TagsPageSwitch })));
const TagPageSwitch = lazy(() => import('./features/tag/routes/tags-page-switch').then(m => ({ default: m.TagPageSwitch })));
const AwardsPageSwitch = lazy(() => import('./features/award/routes/award-switches').then(m => ({ default: m.AwardsPageSwitch })));
const AwardPageSwitch = lazy(() => import('./features/award/routes/award-switches').then(m => ({ default: m.AwardPageSwitch })));
const ChangesSwitch = lazy(() => import('./features/latest/routes/latest-switches').then(m => ({ default: m.ChangesSwitch })));
const LatestSwitch = lazy(() => import('./features/latest/routes/latest-switches').then(m => ({ default: m.LatestSwitch })));
const FaqSwitch = lazy(() => import('./features/faq/faq-switch').then(m => ({ default: m.FaqSwitch })));
const ProfilePageSwitch = lazy(() => import('@features/user/routes/user-switches').then(m => ({ default: m.ProfilePageSwitch })));
const UsersPageSwitch = lazy(() => import('@features/user/routes/user-switches').then(m => ({ default: m.UsersPageSwitch })));
const ShortPageSwitch = lazy(() => import('@features/short/routes/short-page-switch').then(m => ({ default: m.ShortPageSwitch })));
const NonfictionSwitch = lazy(() => import('@features/work/routes/nonfiction-switch').then(m => ({ default: m.NonfictionSwitch })));
const StatsSwitch = lazy(() => import('@features/stats/routes/stats-switch').then(m => ({ default: m.StatsSwitch })));
const SearchSwitch = lazy(() => import('@features/search/routes/search-switch').then(m => ({ default: m.SearchSwitch })));
const AdminPageSwitch = lazy(() => import('@features/user/routes/user-switches').then(m => ({ default: m.AdminPageSwitch })));
const SuggestionSwitch = lazy(() => import('@features/suggestion/routes/suggestion-switch').then(m => ({ default: m.SuggestionSwitch })));

// console.log(process.env)

const container = document.getElementById('root')!;

const root = createRoot(container);

const routeFallback = (
  <main className="flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
    <ProgressSpinner style={{ width: '50px', height: '50px' }} />
  </main>
);

root.render(
  <BrowserRouter>
    <GlobalToastProvider>
      <Suspense fallback={routeFallback}>
        <Routes>
          <Route path="/" element={<App />}>
            <Route index element={<FrontPageSwitch />} />
            <Route path="awards" element={<AwardsPageSwitch />} />
            <Route path="awards/:itemId" element={<AwardPageSwitch />} />
            <Route path="bookindex" element={<BookIndexSwitch />} />
            <Route path="faq" element={<FaqSwitch />} />
            <Route path="omat-viestit" element={<MyFeedbackPage />} />
            <Route path="sovitukset" element={<SovituksetPage />} />
            <Route path="shortstoryindex" element={<ShortIndexSwitch />} />
            <Route path="people" element={<PeoplePageSwitch />} />
            <Route path="people/:itemId" element={<PersonPageSwitch id={null} />} />
            <Route path="magazines" element={<MagazinesPageSwitch />} />
            <Route path="magazines/:magazineId" element={<MagazinePageSwitch />} />
            <Route path="issues/:itemId" element={<IssuePageSwitch />} />
            <Route path="works/:itemId" element={<WorkPageSwitch />} />
            <Route path="editions/:itemId" element={<WorkPageSwitch />} />
            <Route path="bookseries" element={<BookseriesListSwitch />} />
            <Route path="bookseries/:itemId" element={<BookseriesPageSwitch />} />
            <Route path="pubseries" element={<PubseriesListSwitch />} />
            <Route path="pubseries/:itemId" element={<PubseriesPageSwitch />} />
            <Route path="publishers/:itemId" element={<PublisherPageSwitch />} />
            <Route path="publishers" element={<PublisherListSwitch />} />
            <Route path="shorts/:itemId" element={<ShortPageSwitch />} />
            <Route path="tags" element={<TagsPageSwitch />} />
            <Route path="tags/:tagid" element={<TagPageSwitch />} />
            <Route path="/login" element={<LoginView />} />
            <Route path="/register" element={<RegisterView />} />
            <Route path="/forgot-password" element={<ForgotPasswordView />} />
            <Route path="/reset-password" element={<ResetPasswordView />} />
            <Route path="/changes" element={<ChangesSwitch />} />
            <Route path="/latest" element={<LatestSwitch />} />
            <Route path="/faq" element={<FaqSwitch />} />
            <Route path="/nonfiction" element={<NonfictionSwitch />} />
            <Route path="/stats" element={<StatsSwitch />} />
            <Route path="/suggestions" element={<SuggestionSwitch />} />
            <Route path="/home-alt" element={<HomeAlt />} />
            <Route path="/users" element={<UsersPageSwitch />} />
            <Route path="/admin" element={<AdminPageSwitch />} />
            <Route path="/search" element={<SearchSwitch />} />
            <Route path="/users/:itemId" element={<ProfilePageSwitch />} />
            <Route path="*" element={<LoadError notFoundTitle="Sivua ei löydy" notFoundText="Tarkista osoite." />} />
          </Route>
        </Routes>
      </Suspense>
    </GlobalToastProvider>
  </BrowserRouter>);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
