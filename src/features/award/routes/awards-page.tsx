import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Button } from 'primereact/button';
import { FormDialog } from "@components/forms/form-dialog";
import { FormTitle } from "@components/forms/form-field";

import { getApiContent } from '../../../services/user-service';
import { getCurrenUser } from '../../../services/auth-service';
import { isAdmin } from '../../user';
import { Award } from '../types';
import { AwardForm } from '../components/award-form';
import { safeHtml } from "@utils/safe-html";

interface AwardInfoProps {
    award: Award
}

const emptyAward: Award = {
    id: 0,
    name: '',
    description: '',
    domestic: false,
    links: [],
    categories: [],
    winners: []
};

export const AwardDescription = ({ award }: AwardInfoProps) => {
    return (
        <div key={award.id}>
            <h3><Link to={`/awards/${award.id}`}>{award.name}</Link></h3>
            {award.description && (
                <div className="html-content"
                    dangerouslySetInnerHTML={safeHtml(award.description)} />
            )}
        </div>
    )
}

export const Awards = () => {
    const user = useMemo(() => getCurrenUser(), []);
    const [formVisible, setFormVisible] = useState(false);
    const queryClient = useQueryClient();

    // AwardForm also invalidates ['awards'] after saving
    const { data: awards = [] } = useQuery<Award[]>({
        queryKey: ['awards'],
        queryFn: async () => (await getApiContent('awards', null)).data ?? [],
    });

    const onFormClose = () => {
        setFormVisible(false);
        queryClient.invalidateQueries({ queryKey: ['awards'] });
    };

    return (
        <main className='all-content'>
            <div className='mb-5'>
                <div className="grid mb-5 justify-content-center">
                    <h1 className='maintitle mb-3'>Palkinnot</h1>
                </div>
                {isAdmin(user) &&
                    <div className="flex justify-content-end mb-4">
                        <Button
                            type="button"
                            label="Lisää palkinto"
                            icon="pi pi-plus"
                            onClick={() => setFormVisible(true)}
                        />
                    </div>
                }
                <div className="mb-5">
                    Kunkin palkinnon kohdalla luetellaan vain teokset ja henkilöt,
                    jojotka löytyvät tietokannasta. SF-aiheisten palkintojen
                    kohdalla tämä tarkoittaa, että henkilöpalkintojen osalta
                    henkilöltä on julkaistu suomeksi ainakin yksi teos ja
                    teosten kohdalla, että juuri kyseinen teos on saatavilla suomeksi.
                </div>
                {awards && awards.filter(award => award.domestic === true).length > 0 &&
                    <>
                        <h2>Kotimaiset palkinnot</h2>
                        {awards.filter(award => award.domestic === true).map(award => (
                            <AwardDescription key={award.id} award={award} />
                        ))}
                    </>
                }
                {awards && awards.filter(award => award.domestic === false).length > 0 &&
                    <>
                        <h2>Ulkomaiset palkinnot</h2>
                        {awards.filter(award => award.domestic === false).map(award => (
                            <AwardDescription key={award.id} award={award} />
                        ))}
                    </>
                }
            </div>
            <FormDialog
                maximizable
                blockScroll
                className="w-full xl:w-6"
                visible={formVisible}
                onHide={onFormClose}
                header={<FormTitle action="Uusi palkinto" />}
            >
                <AwardForm award={emptyAward} onClose={onFormClose} />
            </FormDialog>
        </main >
    )
}
