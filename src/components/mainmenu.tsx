import React, { useState, useMemo, useEffect, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';

import { Menubar } from 'primereact/menubar';
import { FormDialog } from "@components/forms/form-dialog";

import { getCurrenUser } from '../services/auth-service';
import { logout } from '../services/auth-service';
import { ProgressSpinner } from 'primereact/progressspinner';
import { SearchBox } from '@features/search/components/search-box';
import { accountPath } from '@features/user/utils/return-path';
import { useFeedback } from '@features/feedback/feedback-provider';

// The menu is on every page, but these only open in its dialogs. Loading
// them on demand keeps the forms (and their editors, tables and pickers)
// out of the bundle every visitor downloads before the first paint.
const WorkForm = lazy(() => import('../features/work/components/work-form').then(m => ({ default: m.WorkForm })));
const PersonForm = lazy(() => import('../features/person/components/person-form').then(m => ({ default: m.PersonForm })));

const dialogFallback = (
    <div className="flex justify-content-center p-4">
        <ProgressSpinner style={{ width: '3rem', height: '3rem' }} />
    </div>
);

export default function MainMenu() {
    const user = useMemo(() => { return getCurrenUser() }, []);
    const navigate = useNavigate();
    const feedback = useFeedback();
    // Palaute for everyone: a message to the admins (docs/ui-redesign/pages/feedback.md)
    const feedbackItem = { label: 'Palaute', command: () => feedback.open() };
    const unseen = feedback.counts?.unseen_replies ?? 0;
    const unreadFeedback = feedback.counts?.unread ?? 0;
    //const [currentUser, setCurrentUser] = useState<User | null>(user);
    const [workFormVisible, setWorkFormVisible] = useState(false);
    const [personFormVisible, setPersonFormVisible] = useState(false);
    // Path to navigate to once the corresponding creation dialog has closed.
    const [pendingNav, setPendingNav] = useState<string | null>(null);



    // The forms are told not to self-navigate (navigateOnSuccess={false}) and
    // instead hand us the new item id. The Dialog is a React portal that lives
    // in this (route-persistent) menu; navigating while it is still mounted —
    // or unmounting it after the route has already changed — throws a portal
    // "removeChild" error that blanks the target page. So we close the dialog
    // first and record where to go; the navigation happens in the effect below,
    // which runs only after the dialog has actually unmounted.
    const workFormCallback = (status: boolean, message: string) => {
        if (status && message) setPendingNav('/works/' + message);
        setWorkFormVisible(false);
    }
    const personFormCallback = (id?: string) => {
        if (id) setPendingNav('/people/' + id);
        setPersonFormVisible(false);
    }

    useEffect(() => {
        if (pendingNav && !workFormVisible && !personFormVisible) {
            const target = pendingNav;
            // Navigates only once the dialog has closed (unchanged; the rule surfaced when the search moved out of this component).
            // oxlint-disable-next-line react/set-state-in-effect
            setPendingNav(null);
            navigate(target);
        }
    }, [pendingNav, workFormVisible, personFormVisible, navigate]);
    // The account pages (misc.md, decided: pages, not dialogs), told where to return and that page's title.
    const accountPage = (page: '/login' | '/register') =>
        navigate(accountPath(page, window.location.pathname + window.location.search), { state: { title: document.title } });

    const userName = (): string => {
        //return currentUser !== null ? currentUser.user : "";
        return user !== null ? user.name : "";
    }

    const not_logged_items = [
        {
            label: 'Kirjat',
            url: '/bookindex'
        },
        {
            label: 'Lehdet',
            url: '/magazines'
        },
        {
            label: 'Novellit',
            url: '/shortstoryindex'
        },
        {
            label: 'Hakemistot',
            items: [
                {
                    label: 'Kirjaehdotukset',
                    url: '/suggestions',
                    target: '_blank'
                },
                {
                    label: 'Henkilöt',
                    url: '/people'
                },
                {
                    label: 'Kustantajat',
                    url: '/publishers'
                },
                {
                    label: 'Kirjasarjat',
                    url: '/bookseries'
                },
                {
                    label: 'Kustantajan sarjat',
                    url: '/pubseries'
                },
                {
                    label: 'Asiasanat',
                    url: '/tags'
                },
                {
                    label: 'Sovitukset',
                    url: '/sovitukset'
                },
                {
                    label: 'Palkinnot',
                    url: '/awards'
                },
                {
                    label: 'Tietokirjat',
                    url: '/nonfiction'
                }
            ]
        },
        feedbackItem,
        {
            // Icon-only for visitors: the label is visually hidden but names the
            // item for screen readers (PrimeReact uses it as aria-label).
            label: 'Käyttäjätili',
            className: 'icon-only-menuitem',
            icon: 'fa-solid fa-circle-user',
            items: [
                {
                    label: 'Kirjaudu',
                    command: () => accountPage('/login')
                },
                {
                    label: 'Rekisteröidy',
                    command: () => accountPage('/register')
                }
            ]
        }
    ]

    const logged_items = [
        {
            label: 'Kirjat',
            url: '/bookindex'
        },
        {
            label: 'Lehdet',
            url: '/magazines'
        },
        {
            label: 'Novellit',
            url: '/shortstoryindex'
        },
        {
            label: 'Muut',
            items: [
                {
                    label: 'Kirjaehdotukset',
                    url: '/suggestions',
                    target: '_blank'
                },
                {
                    label: 'Henkilöt',
                    url: '/people'
                },
                {
                    label: 'Kustantajat',
                    url: '/publishers'
                },
                {
                    label: 'Kirjasarjat',
                    url: '/bookseries'
                },
                {
                    label: 'Kustantajan sarjat',
                    url: '/pubseries'
                },
                {
                    label: 'Asiasanat',
                    url: '/tags'
                },
                {
                    label: 'Sovitukset',
                    url: '/sovitukset'
                },
                {
                    label: 'Palkinnot',
                    url: '/awards'
                },
                {
                    label: 'Tietokirjat',
                    url: '/nonfiction'
                },
                {
                    label: 'Tilastot',
                    url: '/stats'
                }
            ]
        },
        feedbackItem,
        ...(user?.role === 'admin' ? [{
            label: unreadFeedback ? `Ylläpito (${unreadFeedback})` : 'Ylläpito',
            icon: 'fa-solid fa-screwdriver-wrench',
            items: [
                {
                    label: 'Uusi teos',
                    icon: 'fa-solid fa-book',
                    command: () => {
                        setWorkFormVisible(true);
                    }
                },
                {
                    label: 'Uusi henkilö',
                    icon: 'fa-solid fa-user',
                    command: () => {
                        setPersonFormVisible(true);
                    }
                },
                {
                    label: 'Ylläpitotyökalut',
                    icon: 'fa-solid fa-list-check',
                    url: '/admin'
                }
            ]
        }] : []),
        {
            label: unseen ? `${userName()} (${unseen})` : userName(),
            icon: 'fa-solid fa-circle-user',
            items: [
                {
                    label: 'Käyttäjät',
                    url: '/users'
                },
                {
                    label: unseen ? `Omat viestit (${unseen})` : 'Omat viestit',
                    url: '/omat-viestit'
                },
                {
                    label: 'Omat tiedot',
                    url: '/users/' + user?.id
                },
                {
                    label: 'Kirjaudu ulos',
                    command: () => { logout(); }
                }

            ]
        }
    ]

    const start = <span><a href="/" > <b>SuomiSF </b></a > </span>
    return (
        <nav aria-label="Päävalikko">
            {workFormVisible &&
                <FormDialog maximizable blockScroll
                    className="w-full lg:w-6"
                    header="Uusi teos" visible={true}
                    onHide={() => setWorkFormVisible(false)}
                >
                    <Suspense fallback={dialogFallback}><WorkForm workId={null} onSubmitCallback={workFormCallback} navigateOnSuccess={false} /></Suspense>
                </FormDialog>
            }
            {personFormVisible &&
                <FormDialog maximizable blockScroll
                    className="w-full lg:w-6"
                    header="Uusi henkilö" visible={true}
                    onHide={() => setPersonFormVisible(false)}
                >
                    <Suspense fallback={dialogFallback}><PersonForm data={null} onSubmitCallback={personFormCallback} navigateOnSuccess={false} /></Suspense>
                </FormDialog>
            }

            <Menubar className="navbar-dark" model={user === null ? not_logged_items : logged_items} start={start} end={<SearchBox />} />
        </nav>
    );
}
