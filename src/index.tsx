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
// Every route other than the shell (App) is code-split into its own chunk,
// loaded on demand. Before this the whole app — every stats chart, every
// admin form, every rarely-visited page — shipped in one 2.58 MB main
// bundle regardless of which page a visitor landed on.
const FrontPageNew = lazy(() => import('./features/front/new/front-page-new').then(m => ({ default: m.FrontPageNew })));
const FaqPageNew = lazy(() => import('./features/faq/faq-page-new').then(m => ({ default: m.FaqPageNew })));
const SearchResultsNew = lazy(() => import('./features/search/new/search-results-new').then(m => ({ default: m.SearchResultsNew })));
const PersonPageNew = lazy(() => import('./features/person/new/person-page-new').then(m => ({ default: m.PersonPageNew })));
const PeopleListNew = lazy(() => import('./features/person/list/people-list-new').then(m => ({ default: m.PeopleListNew })));
const WorkPageNew = lazy(() => import('./features/work/new/work-page-new').then(m => ({ default: m.WorkPageNew })));
const BookIndexNew = lazy(() => import('./features/work/bookindex/book-index-new').then(m => ({ default: m.BookIndexNew })));
const ShortPageNew = lazy(() => import('./features/short/new/short-page-new').then(m => ({ default: m.ShortPageNew })));
const ShortIndexNew = lazy(() => import('./features/short/index/short-index-new').then(m => ({ default: m.ShortIndexNew })));
const PublisherListNew = lazy(() => import('./features/publisher/list/publisher-list-new').then(m => ({ default: m.PublisherListNew })));
const PublisherPageNew = lazy(() => import('./features/publisher/page/publisher-page-new').then(m => ({ default: m.PublisherPageNew })));
const PubseriesListNew = lazy(() => import('./features/pubseries/new/pubseries-list-new').then(m => ({ default: m.PubseriesListNew })));
const PubseriesPageNew = lazy(() => import('./features/pubseries/new/pubseries-page-new').then(m => ({ default: m.PubseriesPageNew })));
const BookseriesListNew = lazy(() => import('./features/bookseries/new/bookseries-list-new').then(m => ({ default: m.BookseriesListNew })));
const BookseriesPageNew = lazy(() => import('./features/bookseries/new/bookseries-page-new').then(m => ({ default: m.BookseriesPageNew })));
const TagsPageNew = lazy(() => import('./features/tag/new/tags-page-new').then(m => ({ default: m.TagsPageNew })));
const TagPageNew = lazy(() => import('./features/tag/new/tag-page-new').then(m => ({ default: m.TagPageNew })));
const MagazinesPageNew = lazy(() => import('./features/magazine/new/magazines-page-new').then(m => ({ default: m.MagazinesPageNew })));
const MagazinePageNew = lazy(() => import('./features/magazine/new/magazine-page-new').then(m => ({ default: m.MagazinePageNew })));
const IssuePageNew = lazy(() => import('./features/issue/new/issue-page-new').then(m => ({ default: m.IssuePageNew })));
const AwardsPageNew = lazy(() => import('./features/award/new/awards-page-new').then(m => ({ default: m.AwardsPageNew })));
const AwardPageNew = lazy(() => import('./features/award/new/award-page-new').then(m => ({ default: m.AwardPageNew })));
const LatestPageNew = lazy(() => import('./features/latest/new/latest-page-new').then(m => ({ default: m.LatestPageNew })));
const ChangesPageNew = lazy(() => import('./features/latest/new/changes-page-new').then(m => ({ default: m.ChangesPageNew })));
const StatsPageNew = lazy(() => import('./features/stats/new/stats-page-new').then(m => ({ default: m.StatsPageNew })));
const SuggestionPageNew = lazy(() => import('./features/suggestion/new/suggestion-page-new').then(m => ({ default: m.SuggestionPageNew })));
const ProfilePageNew = lazy(() => import('./features/user/new/profile-page-new').then(m => ({ default: m.ProfilePageNew })));
const UsersPageNew = lazy(() => import('./features/user/new/users-page-new').then(m => ({ default: m.UsersPageNew })));
const AdminPageNew = lazy(() => import('./features/admin/new/admin-page-new').then(m => ({ default: m.AdminPageNew })));
const MyFeedbackPage = lazy(() => import('./features/feedback/my-feedback-page').then(m => ({ default: m.MyFeedbackPage })));
const SovituksetPage = lazy(() => import('./features/adaptations/sovitukset-page').then(m => ({ default: m.SovituksetPage })));
const LoginView = lazy(() => import('./features/user/components/login-view'));
const RegisterView = lazy(() => import('./features/user/components/register-view').then(m => ({ default: m.RegisterView })));
const ForgotPasswordView = lazy(() => import('./features/user/components/forgot-password-view').then(m => ({ default: m.ForgotPasswordView })));
const ResetPasswordView = lazy(() => import('./features/user/components/reset-password-view').then(m => ({ default: m.ResetPasswordView })));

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
            <Route index element={<FrontPageNew />} />
            <Route path="awards" element={<AwardsPageNew />} />
            <Route path="awards/:itemId" element={<AwardPageNew />} />
            <Route path="bookindex" element={<BookIndexNew />} />
            <Route path="faq" element={<FaqPageNew />} />
            <Route path="omat-viestit" element={<MyFeedbackPage />} />
            <Route path="sovitukset" element={<SovituksetPage />} />
            <Route path="shortstoryindex" element={<ShortIndexNew />} />
            <Route path="people" element={<PeopleListNew />} />
            <Route path="people/:itemId" element={<PersonPageNew id={null} />} />
            <Route path="magazines" element={<MagazinesPageNew />} />
            <Route path="magazines/:magazineId" element={<MagazinePageNew />} />
            <Route path="issues/:itemId" element={<IssuePageNew />} />
            <Route path="works/:itemId" element={<WorkPageNew />} />
            <Route path="editions/:itemId" element={<WorkPageNew />} />
            <Route path="bookseries" element={<BookseriesListNew />} />
            <Route path="bookseries/:itemId" element={<BookseriesPageNew />} />
            <Route path="pubseries" element={<PubseriesListNew />} />
            <Route path="pubseries/:itemId" element={<PubseriesPageNew />} />
            <Route path="publishers/:itemId" element={<PublisherPageNew />} />
            <Route path="publishers" element={<PublisherListNew />} />
            <Route path="shorts/:itemId" element={<ShortPageNew />} />
            <Route path="tags" element={<TagsPageNew />} />
            <Route path="tags/:tagid" element={<TagPageNew />} />
            <Route path="/login" element={<LoginView />} />
            <Route path="/register" element={<RegisterView />} />
            <Route path="/forgot-password" element={<ForgotPasswordView />} />
            <Route path="/reset-password" element={<ResetPasswordView />} />
            <Route path="/changes" element={<ChangesPageNew />} />
            <Route path="/latest" element={<LatestPageNew />} />
            <Route path="/faq" element={<FaqPageNew />} />
            <Route path="/nonfiction" element={<BookIndexNew kind="tietokirjat" />} />
            <Route path="/stats" element={<StatsPageNew />} />
            <Route path="/suggestions" element={<SuggestionPageNew />} />
            <Route path="/users" element={<UsersPageNew />} />
            <Route path="/admin" element={<AdminPageNew />} />
            <Route path="/search" element={<SearchResultsNew />} />
            <Route path="/users/:itemId" element={<ProfilePageNew />} />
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
