import { OverviewTab } from './overview-tab';
import { PublicationsTab } from './publications-tab';
import { ContentTab } from './content-tab';
import { PeopleTab } from './people-tab';
import { PublishersTab } from './publishers-tab';
import { StoriesTab } from './stories-tab';
import { MagazinesTab } from './magazines-tab';
import { BooksTab } from './books-tab';
import { AwardsTab } from './awards-tab';
import { CoverageTab } from './coverage-tab';
import { VisitorStats } from '../components/visitor-stats';
import { PageviewTable } from '../components/pageview-table';

// The statistics tabs, arranged by the question asked. Each tab fetches its
// own data from /api/stats/* when opened; the plan is in docs/stats-plan.md.

export interface StatsTab {
    key: string;
    header: string;
    content: () => React.JSX.Element;
    adminOnly?: boolean;
}

export const TABS: StatsTab[] = [
    { key: 'yleiskatsaus', header: 'Yleistä', content: () => <OverviewTab /> },
    { key: 'julkaisut', header: 'Julkaisut ajallisesti', content: () => <PublicationsTab /> },
    { key: 'sisalto', header: 'Sisältö', content: () => <ContentTab /> },
    { key: 'henkilot', header: 'Henkilöt', content: () => <PeopleTab /> },
    { key: 'kustantajat', header: 'Kustantajat', content: () => <PublishersTab /> },
    { key: 'novellit', header: 'Novellit', content: () => <StoriesTab /> },
    { key: 'lehdet', header: 'Lehdet', content: () => <MagazinesTab /> },
    { key: 'kirjat', header: 'Kirjat esineinä', content: () => <BooksTab /> },
    { key: 'palkinnot', header: 'Palkinnot', content: () => <AwardsTab /> },
    { key: 'kattavuus', header: 'Kattavuus', content: () => <CoverageTab /> },
    { key: 'kavijat', header: 'Kävijät', content: () => <VisitorStats />, adminOnly: true },
    { key: 'kaynnit', header: 'Käynnit', content: () => <PageviewTable />, adminOnly: true },
];
