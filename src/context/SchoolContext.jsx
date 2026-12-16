import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const SchoolContext = createContext(null);
const STORAGE_KEY = 'pvc_context_v2';

const CAMPUSES = {
  mthatha: {
    id: 'mthatha',
    label: 'Mthatha',
    shortLabel: 'Mthatha Campus',
    region: 'Eastern Cape',
    province: 'Eastern Cape',
    hasCollege: true,
    hasHighSchool: true,
    mapQuery: 'Mthatha, Eastern Cape, South Africa',
    college: {
      phone: '047 065 0109',
      phoneTel: '0470650109',
      whatsapp: '079 704 8825',
      whatsappLink: 'https://wa.me/27797048825',
      whatsapp2: '063 976 1336',
      whatsapp2Link: 'https://wa.me/27639761336',
      email: 'mthatha@plainviewcollege.co.za',
      address: 'Mthatha, Eastern Cape',
      addressDetail: 'Mthatha, Eastern Cape, South Africa',
      note: 'Contact us for Mthatha College campus directions.',
    },
    highschool: {
      phone: '047 050 4420',
      phoneTel: '0470504420',
      whatsapp: '081 871 4796',
      whatsappLink: 'https://wa.me/27818714796',
      whatsapp2: '',
      whatsapp2Link: '',
      email: 'pvc.high@plainviewcollege.co.za',
      address: 'Mthatha, Eastern Cape',
      addressDetail: 'Mthatha, Eastern Cape, South Africa',
      note: 'Contact us for Mthatha High School campus directions.',
    },
  },
  johannesburg: {
    id: 'johannesburg',
    label: 'Johannesburg',
    shortLabel: 'Johannesburg Campus',
    region: 'Gauteng',
    province: 'Gauteng',
    hasCollege: true,
    hasHighSchool: false,
    mapQuery: 'Johannesburg, Gauteng, South Africa',
    college: {
      phone: '079 704 8825',
      phoneTel: '0797048825',
      whatsapp: '079 704 8825',
      whatsappLink: 'https://wa.me/27797048825',
      whatsapp2: '',
      whatsapp2Link: '',
      email: '',
      address: 'Johannesburg, Gauteng',
      addressDetail: 'Johannesburg, Gauteng, South Africa',
      note: 'Contact us on WhatsApp for campus directions, fees and enrolment details.',
    },
    highschool: null,
  },
};

export const campusList = Object.values(CAMPUSES);
export function getCampus(id) { return CAMPUSES[id] || CAMPUSES.mthatha; }

export const BANKING_PARTNER = {
  name: 'Capitec Education Finance',
  shortName: 'Capitec',
  logo: 'https://plainviewcollege.lovable.app/assets/capitec-partners-DYAxcRsj.jpg',
  fallbackLogo: '/images/accreditation/capitec.png',
  description: 'Education finance through Capitec, with up to R500,000 finance and up to 84 months to repay (subject to Capitec approval).',
  note: 'Get up to R500,000 finance with up to 84 months to repay through our Capitec education finance partnership.',
};

export const TRUST_FACTS = {
  founded: '2020',
  families: 'Trusted by Eastern Cape families since 2020',
  students: '1,500+ students trained',
  campusesLine: 'Mthatha & Johannesburg campuses, plus online learning',
};

export const TESTIMONIALS = [
  {
    quote: 'Plainview gave me both the qualification and the confidence to start my own business in Mthatha.',
    name: 'Lwazi M.',
    role: 'N6 Business Graduate',
  },
  {
    quote: 'The lecturers are hands-on and treat us like future colleagues. The workshops are world class.',
    name: 'Asanda K.',
    role: 'Engineering Student',
  },
  {
    quote: 'The Cisco-aligned training opened doors I never thought possible. Forever grateful for the support.',
    name: 'Nomvuyo S.',
    role: 'IT Graduate',
  },
];

export const DIVISION_REGISTRATIONS = {
  college: [
    { name: 'Department of Higher Education & Training', short: 'DHET', logo: '/images/accreditation/dhet.webp', note: 'Registered with the Department of Higher Education & Training (DHET).' },
    { name: 'Quality Council for Trades and Occupations', short: 'QCTO', logo: '/images/accreditation/qcto.png', note: 'QCTO-aligned occupational quality assurance.' },
    { name: 'Cisco Networking Academy', short: 'Cisco', logo: '/images/accreditation/cisco.png', note: 'Cisco Networking Academy / Cisco-aligned IT training.' },
    { name: 'CHIETA', short: 'CHIETA', logo: '/images/accreditation/chieta.png', note: 'CHIETA (sector education and training) — as listed by Plainview.' },
  ],
  highschool: [
    { name: 'Department of Basic Education', short: 'DBE', logo: '/images/accreditation/dbe.png', note: 'Registered with the Department of Basic Education (DBE).' },
    { name: 'Umalusi', short: 'Umalusi', logo: '/images/accreditation/umalusi.png', note: 'Quality assurance aligned to South African standards (Umalusi).' },
  ],
};

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { campus: 'mthatha', division: 'highschool' };
    const parsed = JSON.parse(raw);
    const campus = CAMPUSES[parsed.campus] ? parsed.campus : 'mthatha';
    let division = parsed.division === 'highschool' ? 'highschool' : 'college';
    if (campus === 'johannesburg' && division === 'highschool') division = 'college';
    return { campus, division };
  } catch {
    return { campus: 'mthatha', division: 'highschool' };
  }
}

export function SchoolProvider({ children }) {
  const [state, setState] = useState(loadInitial);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }, [state]);

  const api = useMemo(() => {
    const campus = getCampus(state.campus);
    const division = state.division;
    const isCollege = division === 'college';
    const isHighSchool = division === 'highschool';
    const contact = isHighSchool ? (campus.highschool || campus.college) : campus.college;
    const divisionLabel = isHighSchool ? 'High School' : 'College';
    const brandName = isHighSchool ? 'Plainview High School' : 'Plainview College';
    const logo = isHighSchool ? '/images/brand/plainview-high-school-logo.png' : '/images/brand/plainview-college-logo.png';
    const logoAlt = brandName;
    const theme = isHighSchool ? 'highschool' : 'college';
    const registrations = DIVISION_REGISTRATIONS[division] || DIVISION_REGISTRATIONS.college;
    const tagline = isHighSchool ? 'Grades 8–12 · CAPS-aligned' : 'Accredited · Career-focused';
    return {
      campusId: campus.id,
      campus,
      division,
      isCollege,
      isHighSchool,
      divisionLabel,
      brandName,
      logo,
      logoAlt,
      theme,
      contact,
      registrations,
      bankingPartner: BANKING_PARTNER,
      trustFacts: TRUST_FACTS,
      testimonials: TESTIMONIALS,
      tagline,
      setCampus: (campusId) => {
        setState(prev => {
          const nextCampus = CAMPUSES[campusId] ? campusId : prev.campus;
          let nextDivision = prev.division;
          if (nextCampus === 'johannesburg' && nextDivision === 'highschool') nextDivision = 'college';
          return { campus: nextCampus, division: nextDivision };
        });
      },
      setDivision: (division) => {
        setState(prev => {
          const nextDiv = division === 'highschool' ? 'highschool' : 'college';
          if (prev.campus === 'johannesburg' && nextDiv === 'highschool') return prev;
          return { ...prev, division: nextDiv };
        });
      },
      setContext: (campusId, division) => {
        const c = CAMPUSES[campusId] ? campusId : 'mthatha';
        let d = division === 'highschool' ? 'highschool' : 'college';
        if (c === 'johannesburg' && d === 'highschool') d = 'college';
        setState({ campus: c, division: d });
      },
    };
  }, [state]);

  return <SchoolContext.Provider value={api}>{children}</SchoolContext.Provider>;
}

export function useSchool() {
  const ctx = useContext(SchoolContext);
  if (!ctx) throw new Error('useSchool must be used within SchoolProvider');
  return ctx;
}
