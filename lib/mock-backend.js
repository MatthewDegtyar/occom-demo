// Dummy-data backend for occom-frontend, as an in-app module.
//
// This is the demo's data source: the real backend is not part of this repo,
// so the archived demo generates a deterministic dataset at import time and
// serves it through app/api/mock/[...path]/route.js. No dependencies.

// ---------- deterministic PRNG ----------
let _s = 1337;
function rnd() { _s = (_s * 1664525 + 1013904223) % 4294967296; return _s / 4294967296; }
const pick = (a) => a[Math.floor(rnd() * a.length)];
const int = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));

// ---------- seed data ----------
const COLLEGE_SEED = [
  ["University of Michigan", "UMICH", "Ann Arbor", "MI", 42.2808, -83.7430, "48109"],
  ["Arizona State University", "ASU", "Tempe", "AZ", 33.4242, -111.9281, "85281"],
  ["University of Texas at Austin", "UT Austin", "Austin", "TX", 30.2849, -97.7341, "78712"],
  ["Ohio State University", "OSU", "Columbus", "OH", 40.0067, -83.0305, "43210"],
  ["University of Florida", "UF", "Gainesville", "FL", 29.6436, -82.3549, "32611"],
  ["Penn State University", "PSU", "University Park", "PA", 40.7982, -77.8599, "16802"],
  ["University of Washington", "UW", "Seattle", "WA", 47.6553, -122.3035, "98195"],
  ["Georgia Institute of Technology", "Georgia Tech", "Atlanta", "GA", 33.7756, -84.3963, "30332"],
  ["University of Illinois Urbana-Champaign", "UIUC", "Champaign", "IL", 40.1020, -88.2272, "61820"],
  ["Rutgers University", "Rutgers", "New Brunswick", "NJ", 40.5008, -74.4474, "08901"],
  ["University of Colorado Boulder", "CU Boulder", "Boulder", "CO", 40.0076, -105.2659, "80309"],
  ["North Carolina State University", "NC State", "Raleigh", "NC", 35.7847, -78.6821, "27695"],
  ["University of Minnesota", "UMN", "Minneapolis", "MN", 44.9740, -93.2277, "55455"],
  ["Purdue University", "Purdue", "West Lafayette", "IN", 40.4237, -86.9212, "47907"],
  ["University of Wisconsin-Madison", "UW-Madison", "Madison", "WI", 43.0766, -89.4125, "53706"],
  ["Boston University", "BU", "Boston", "MA", 42.3505, -71.1054, "02215"],
  ["University of Oregon", "UO", "Eugene", "OR", 44.0448, -123.0726, "97403"],
  ["Michigan State University", "MSU", "East Lansing", "MI", 42.7018, -84.4822, "48824"],
  ["University of Utah", "U of U", "Salt Lake City", "UT", 40.7649, -111.8421, "84112"],
  ["Virginia Tech", "VT", "Blacksburg", "VA", 37.2284, -80.4234, "24061"],
  ["University of Arizona", "UA", "Tucson", "AZ", 32.2319, -110.9501, "85721"],
  ["Indiana University Bloomington", "IU", "Bloomington", "IN", 39.1682, -86.5230, "47405"],
  ["University of Iowa", "Iowa", "Iowa City", "IA", 41.6627, -91.5550, "52242"],
  ["University of Georgia", "UGA", "Athens", "GA", 33.9480, -83.3773, "30602"],
  ["Clemson University", "Clemson", "Clemson", "SC", 34.6834, -82.8374, "29634"],
  ["University of Kansas", "KU", "Lawrence", "KS", 38.9543, -95.2558, "66045"],
  ["University of Nebraska-Lincoln", "UNL", "Lincoln", "NE", 40.8202, -96.7005, "68588"],
  ["Temple University", "Temple", "Philadelphia", "PA", 39.9812, -75.1554, "19122"],
  ["San Diego State University", "SDSU", "San Diego", "CA", 32.7757, -117.0719, "92182"],
  ["Florida State University", "FSU", "Tallahassee", "FL", 30.4419, -84.2985, "32306"],
];

const SCHOOL_SEED = [
  ["College of Literature, Science, and the Arts", "LSA"],
  ["College of Engineering", "ENG"],
  ["School of Business", "BUS"],
  ["College of Education", "EDU"],
  ["School of Public Health", "SPH"],
  ["College of Fine Arts", "ARTS"],
];

const DEPT_SEED = {
  LSA: [["Psychology","PSYCH"],["Economics","ECON"],["Sociology","SOC"],["Biology","BIOL"],["Chemistry","CHEM"],["Mathematics","MATH"],["English","ENGL"],["Political Science","POLSCI"]],
  ENG: [["Computer Science","EECS"],["Mechanical Engineering","MECHENG"],["Civil Engineering","CEE"],["Industrial & Operations Engineering","IOE"],["Biomedical Engineering","BME"]],
  BUS: [["Accounting","ACC"],["Finance","FIN"],["Marketing","MKT"],["Management & Organizations","MO"],["Business Analytics","BA"]],
  EDU: [["Educational Studies","EDUC"],["Curriculum & Instruction","CI"]],
  SPH: [["Epidemiology","EPID"],["Health Behavior","HBEHED"],["Biostatistics","BIOSTAT"]],
  ARTS: [["Art History","HISTART"],["Music Theory","THEORY"],["Theatre & Drama","THTREMUS"]],
};

const COURSE_SEED = {
  PSYCH: [["101","Introduction to Psychology","Survey of the scientific study of behavior and mental processes, covering perception, learning, memory, development, personality, and psychopathology."],["240","Introduction to Cognitive Psychology","Examines attention, memory, language, reasoning, and decision making through experimental evidence and computational models."],["330","Social Psychology","How individuals think, feel, and behave in social contexts: attitudes, conformity, group dynamics, and prejudice."],["350","Abnormal Psychology","Classification, etiology, and treatment of psychological disorders using the biopsychosocial model."],["270","Human Development","Physical, cognitive, and socioemotional development across the lifespan."]],
  ECON: [["101","Principles of Microeconomics","Consumer and firm behavior, market structures, price theory, and welfare analysis."],["102","Principles of Macroeconomics","National income accounting, growth, unemployment, inflation, and monetary and fiscal policy."],["401","Intermediate Microeconomic Theory","Rigorous treatment of consumer theory, production, general equilibrium, and game theory."],["452","Public Finance","Government expenditure and taxation, externalities, public goods, and social insurance."]],
  SOC: [["100","Principles of Sociology","Introduction to sociological concepts: culture, socialization, stratification, and social institutions."],["305","Introduction to Sociological Research","Research design, measurement, sampling, and analysis of social data."],["445","Race and Ethnic Relations","Historical and contemporary analysis of racial and ethnic stratification."]],
  BIOL: [["171","Introductory Biology: Ecology and Evolution","Evolutionary mechanisms, population and community ecology, and biodiversity."],["225","Human Anatomy","Gross and microscopic structure of the human body organized by system."],["305","Genetics","Transmission, molecular, and population genetics with problem-based analysis."]],
  CHEM: [["130","General Chemistry","Atomic structure, bonding, stoichiometry, thermochemistry, and equilibrium."],["210","Structure and Reactivity I","Introductory organic chemistry: structure, stereochemistry, and reaction mechanisms."],["351","Physical Chemistry","Thermodynamics, kinetics, and quantum mechanics applied to chemical systems."]],
  MATH: [["115","Calculus I","Limits, derivatives, applications of differentiation, and introductory integration."],["216","Introduction to Differential Equations","First- and second-order ODEs, systems, Laplace transforms, and applications."],["217","Linear Algebra","Vector spaces, linear transformations, eigenvalues, and orthogonality."],["425","Introduction to Probability","Probability spaces, random variables, distributions, and limit theorems."]],
  ENGL: [["125","Writing and Academic Inquiry","Argument, evidence, and revision in academic writing across disciplines."],["298","Introduction to Literary Studies","Close reading, critical theory, and the conventions of literary analysis."]],
  POLSCI: [["101","Introduction to Political Theory","Classical and modern political thought from Plato to Rawls."],["160","Introduction to World Politics","States, institutions, conflict, and cooperation in the international system."]],
  EECS: [["183","Elementary Programming Concepts","Introductory programming in C++: control flow, functions, arrays, and problem decomposition."],["280","Programming and Data Structures","Abstract data types, recursion, sorting, algorithmic analysis, and object-oriented design."],["376","Foundations of Computer Science","Automata, computability, and algorithmic complexity."],["445","Introduction to Machine Learning","Supervised and unsupervised learning, model selection, neural networks, and evaluation."],["485","Web Systems","HTTP, client-server architecture, scalable backends, and full-stack development."]],
  MECHENG: [["211","Introduction to Solid Mechanics","Stress, strain, torsion, bending, and failure criteria for deformable bodies."],["320","Fluid Mechanics","Fluid statics, control-volume analysis, dimensional analysis, and viscous flow."],["382","Mechanical Behavior of Materials","Elasticity, plasticity, fracture, and fatigue in engineering materials."]],
  CEE: [["265","Sustainable Engineering Principles","Life-cycle assessment, environmental systems, and sustainable infrastructure design."],["345","Structural Engineering","Analysis of determinate and indeterminate structures under load."]],
  IOE: [["265","Probability and Statistics for Engineers","Probability models, estimation, hypothesis testing, and regression for engineering data."],["333","Risk Analysis and Decision Making","Quantitative risk assessment, decision trees, utility theory, and Monte Carlo simulation."],["452","Corporate Finance for Engineers","Capital budgeting, cost of capital, and financial decision making in technical firms."]],
  BME: [["211","Circuits and Systems for BME","Linear circuits, signals, and instrumentation for biomedical applications."],["350","Biomedical Instrumentation","Sensors, amplifiers, and signal conditioning for physiological measurement."]],
  ACC: [["300","Financial Accounting","Preparation and interpretation of financial statements under GAAP."],["312","Managerial Accounting","Cost behavior, budgeting, variance analysis, and performance measurement."]],
  FIN: [["300","Financial Management","Time value of money, valuation, capital structure, and risk-return tradeoffs."],["408","Investments","Portfolio theory, asset pricing models, fixed income, and derivatives."]],
  MKT: [["300","Marketing Management","Segmentation, targeting, positioning, and the marketing mix."],["412","Consumer Behavior","Psychological and social determinants of consumer decision making."]],
  MO: [["300","Behavioral Theory in Management","Motivation, leadership, teams, and organizational culture."],["409","Negotiations","Distributive and integrative bargaining, coalitions, and dispute resolution."]],
  BA: [["300","Applied Business Analytics","Data wrangling, visualization, and predictive modeling for business decisions."],["452","Data Mining for Business","Clustering, classification, and association rules applied to commercial datasets."]],
  EDUC: [["118","Schooling in a Multicultural Society","Equity, access, and identity in K-12 education."],["310","Learning Theory and Instruction","Cognitive and sociocultural theories applied to instructional design."]],
  CI: [["305","Assessment and Measurement","Design and validation of classroom and large-scale assessments."]],
  EPID: [["503","Introduction to Epidemiology","Study design, measures of association, bias, and causal inference in population health."]],
  HBEHED: [["500","Human Behavior and Health","Behavioral theory applied to health promotion and intervention design."]],
  BIOSTAT: [["501","Introduction to Biostatistics","Descriptive statistics, inference, and regression for health sciences."]],
  HISTART: [["101","Introduction to Art History","Global survey of visual culture from antiquity to the present."]],
  THEORY: [["137","Music Theory I","Diatonic harmony, voice leading, and analysis of tonal repertoire."]],
  THTREMUS: [["211","Introduction to Theatre","Dramatic literature, production practice, and performance analysis."]],
};


// Research interests per department, so vector search returns plausible matches.
const DEPT_INTERESTS = {
  PSYCH: ["Cognitive Neuroscience", "Memory and Attention", "Developmental Psychology", "Judgment and Decision Making", "Psychometrics"],
  ECON: ["Labor Economics", "Applied Econometrics", "Behavioral Economics", "Public Finance", "Industrial Organization"],
  SOC: ["Social Stratification", "Urban Sociology", "Demography", "Quantitative Methods", "Race and Ethnicity"],
  BIOL: ["Evolutionary Genomics", "Population Ecology", "Molecular Genetics", "Conservation Biology", "Systems Biology"],
  CHEM: ["Organic Synthesis", "Computational Chemistry", "Spectroscopy", "Catalysis", "Materials Chemistry"],
  MATH: ["Probability Theory", "Numerical Analysis", "Partial Differential Equations", "Combinatorics", "Statistical Learning Theory"],
  ENGL: ["Postcolonial Literature", "Rhetoric and Composition", "Digital Humanities", "Modernism", "Narrative Theory"],
  POLSCI: ["Comparative Politics", "International Security", "Political Economy", "Democratic Theory", "Public Opinion"],
  EECS: ["Machine Learning", "Deep Learning", "Natural Language Processing", "Computer Vision", "Distributed Systems", "Computer Architecture", "Reinforcement Learning"],
  MECHENG: ["Computational Fluid Dynamics", "Robotics", "Solid Mechanics", "Additive Manufacturing", "Thermal Systems"],
  CEE: ["Structural Health Monitoring", "Sustainable Infrastructure", "Transportation Networks", "Geotechnical Engineering"],
  IOE: ["Operations Research", "Stochastic Modeling", "Machine Learning for Operations", "Human Factors", "Risk Analysis"],
  BME: ["Medical Imaging", "Biosignal Processing", "Neural Engineering", "Biomechanics", "Machine Learning in Healthcare"],
  ACC: ["Financial Reporting", "Auditing", "Tax Policy", "Earnings Quality"],
  FIN: ["Asset Pricing", "Corporate Finance", "Market Microstructure", "Derivatives", "Machine Learning in Finance"],
  MKT: ["Consumer Behavior", "Digital Marketing", "Pricing Strategy", "Brand Management", "Marketing Analytics"],
  MO: ["Organizational Behavior", "Leadership", "Team Dynamics", "Negotiation"],
  BA: ["Business Analytics", "Predictive Modeling", "Machine Learning", "Data Mining", "Causal Inference"],
  EDUC: ["Educational Equity", "Learning Sciences", "Teacher Preparation", "Multicultural Education"],
  CI: ["Assessment Design", "Curriculum Theory", "Instructional Technology"],
  EPID: ["Infectious Disease Epidemiology", "Causal Inference", "Chronic Disease", "Global Health"],
  HBEHED: ["Health Behavior Change", "Health Communication", "Community Interventions"],
  BIOSTAT: ["Survival Analysis", "Bayesian Methods", "Statistical Learning Theory", "Clinical Trials"],
  HISTART: ["Renaissance Art", "Visual Culture", "Museum Studies", "Modern and Contemporary Art"],
  THEORY: ["Music Theory", "Tonal Analysis", "Music Cognition", "Historical Musicology"],
  THTREMUS: ["Performance Studies", "Dramaturgy", "Theatre History", "Devised Theatre"],
};

const PUBLISHERS = ["Pearson","Cengage","McGraw Hill","Wiley","Oxford University Press","SAGE Publications","W. W. Norton","Springer","Elsevier","Macmillan Learning","Routledge","MIT Press"];
const FIRST = ["Elena","Marcus","Priya","David","Sarah","James","Aisha","Robert","Mei","Carlos","Hannah","Tomas","Nia","Daniel","Rachel","Omar","Grace","Peter","Lucia","Kwame","Anna","Victor","Fatima","Ethan","Yuki","Samuel","Ingrid","Andre","Leila","Jonathan"];
const LAST = ["Vasquez","Chen","Patel","Okonkwo","Lindqvist","Moreau","Kim","Rossi","Nakamura","Delgado","Brennan","Fischer","Adeyemi","Novak","Whitfield","Haddad","Sorensen","Alvarez","Petrov","Mbeki","Kaufman","Silva","Nguyen","Hartley","Bauer","Costa","Ivanova","Osei","Marchetti","Sullivan"];
const TITLES = ["Professor","Associate Professor","Assistant Professor","Clinical Professor","Lecturer","Teaching Professor","Professor Emeritus"];
const SEMESTERS = ["Fall","Spring","Summer"];
const MODES = ["In Person","Online","Hybrid"];

// ---------- build dataset ----------
const colleges = [], schools = [], departments = [], courses = [], professors = [], sections = [], textbooks = [];
let sid = 1, did = 1, cid = 1, pid = 1, secid = 1;

COLLEGE_SEED.forEach(([name, abbr, city, state, lat, lng, zip], ci) => {
  const college_id = ci + 1;
  const domain = abbr.toLowerCase().replace(/[^a-z]/g, "") + ".edu";
  colleges.push({
    college_id, name, abbreviation: abbr, location: `${city}, ${state}`,
    website: `https://www.${domain}`, contact_email: `admissions@${domain}`,
    phone: `(${int(200,899)}) ${int(200,899)}-${String(int(1000,9999))}`,
    addr: `${int(100,2999)} ${pick(["University Ave","Campus Dr","College St","Main St","Academic Way"])}`,
    city, state, zip, latitude: lat, longitude: lng,
    created_at: "2024-01-15T10:00:00Z", updated_at: "2025-08-02T14:32:00Z", domain,
  });

  const nSchools = ci < 12 ? SCHOOL_SEED.length : 4;
  SCHOOL_SEED.slice(0, nSchools).forEach(([sname, scode]) => {
    const school_id = sid++;
    schools.push({ school_id, name: sname, code: scode, college_id,
      website: `https://${scode.toLowerCase()}.${domain}`, contact_email: `info@${scode.toLowerCase()}.${domain}`,
      contact_phone: `(${int(200,899)}) ${int(200,899)}-${String(int(1000,9999))}`,
      created_at: "2024-01-15T10:00:00Z", updated_at: "2025-08-02T14:32:00Z" });

    DEPT_SEED[scode].forEach(([dname, dcode]) => {
      const department_id = did++;
      departments.push({ department_id, name: dname, code: dcode, school_id, college_id,
        contact_email: `${dcode.toLowerCase()}@${domain}`,
        contact_phone: `(${int(200,899)}) ${int(200,899)}-${String(int(1000,9999))}`,
        website: `https://${dcode.toLowerCase()}.${domain}`,
        created_at: "2024-01-15T10:00:00Z", updated_at: "2025-08-02T14:32:00Z" });

      // professors
      const nProfs = int(3, 6);
      for (let i = 0; i < nProfs; i++) {
        const professor_id = pid++;
        const fn = pick(FIRST), ln = pick(LAST);
        const email = `${fn[0].toLowerCase()}${ln.toLowerCase()}@${domain}`;
        professors.push({
          professor_id, name: `${fn} ${ln}`, title: pick(TITLES),
          bio: `${fn} ${ln} researches ${dname.toLowerCase()}, focusing on ${pick(DEPT_INTERESTS[dcode] || [dname]).toLowerCase()} and ${pick(DEPT_INTERESTS[dcode] || [dname]).toLowerCase()}. Their work has appeared in leading peer-reviewed venues and has been supported by ${pick(["NSF","NIH","the Sloan Foundation","the Mellon Foundation","DARPA"])}.`,
          emails: [email], primary_email: email,
          picture_url: null,
          phone_numbers: [{ type: "office", number: `(${int(200,899)}) ${int(200,899)}-${String(int(1000,9999))}` }],
          office_location: `${int(100,899)} ${pick(["Angell Hall","Weiser Hall","East Hall","Ross Building","Chrysler Center"])}`,
          profile_url: `https://${dcode.toLowerCase()}.${domain}/people/${fn.toLowerCase()}-${ln.toLowerCase()}`,
          personal_website: [],
          research_interests: (() => {
            const poolFor = DEPT_INTERESTS[dcode] || [dname];
            const chosen = new Set([dname]);
            while (chosen.size < Math.min(4, poolFor.length + 1)) chosen.add(pick(poolFor));
            return [...chosen];
          })(),
          publications: [
            `"${pick(["Revisiting","Rethinking","Measuring","Modeling"])} ${dname} in Practice", Journal of ${dname}, 202${int(0,5)}`,
            `"${pick(["A Framework for","Evidence on","Toward"])} ${pick(["Adaptive","Robust","Scalable"])} ${dname}", Annual Review, 202${int(0,5)}`,
          ],
          h_index: int(4, 48), works_count: int(12, 220), cited_by_count: int(80, 14000),
          openalex_id: `A${int(1000000000, 4999999999)}`,
          department_id, school_id, college_id,
        });
      }

      // courses
      (COURSE_SEED[dcode] || []).forEach(([num, ctitle, desc]) => {
        const course_id = cid++;
        const lvl = num[0] <= "2" ? "Undergraduate — Lower" : num[0] <= "4" ? "Undergraduate — Upper" : "Graduate";
        const deptProfs = professors.filter((p) => p.department_id === department_id);
        // 2-3 sections in each of the three tracked academic years
        const perYear = int(2, 3);
        const nSec = perYear * 3;
        const secIds = [];
        for (let k = 0; k < nSec; k++) {
          const section_id = secid++;
          const prof = deptProfs[k % deptProfs.length];
          const year = 2023 + Math.floor(k / perYear);
          sections.push({
            section_id, course_id, section_code: `${String(k + 1).padStart(3, "0")}`,
            semester: pick(SEMESTERS), term_year: year, academic_year: year,
            instruction_mode: pick(MODES), credit_hours: int(3, 4),
            enrollment: int(18, 420), professor_id: prof.professor_id,
            professor: { name: prof.name },
            file_url: rnd() > 0.5 ? `https://${domain}/syllabi/${dcode}${num}-${year}.pdf` : null,
            description: desc,
            learning_objectives: `Students will be able to ${pick(["apply","evaluate","synthesize","critique"])} core concepts in ${ctitle.toLowerCase()}, ${pick(["interpret quantitative evidence","construct written arguments","design and run experiments","build working models"])}, and communicate findings to technical and general audiences.`,
            readings: `Required text plus selected articles distributed weekly.`,
          });
          secIds.push(section_id);
        }
        // textbooks for this course
        const nTb = int(1, 3);
        const tbs = [];
        for (let t = 0; t < nTb; t++) {
          const pub = pick(PUBLISHERS);
          const edition = `${int(2, 14)}th Edition`;
          const isbn = `978${int(1000000000, 9999999999)}`;
          const tb = {
            isbn_13: isbn, isbn_10: String(int(1000000000, 1999999999)),
            asin: `B0${int(10000000, 99999999)}`,
            title: t === 0 ? ctitle : `${ctitle}: ${pick(["A Modern Approach","Concepts and Applications","Theory and Practice","An Introduction","Principles and Cases"])}`,
            edition, publisher: pub,
            contributors: [`${pick(FIRST)} ${pick(LAST)}`, `${pick(FIRST)} ${pick(LAST)}`],
            publication_year: int(2016, 2025), format: pick(["Hardcover", "Paperback", "eTextbook"]),
            print_length: int(320, 1180), item_weight: +(rnd() * 3 + 0.6).toFixed(2),
            dimensions: `8.5 x 1.2 x 11 inches`,
            list_price: +(int(60, 320) + 0.99).toFixed(2),
            amazon_price: +(int(35, 240) + 0.99).toFixed(2),
            work_id: `W${int(100000, 999999)}`, created_at: "2024-06-01T00:00:00Z",
            url: `https://www.amazon.com/dp/B0${int(10000000, 99999999)}`,
          };
          textbooks.push(tb); tbs.push(tb);
        }
        courses.push({
          course_id, course_code: `${dcode} ${num}`, course_title: ctitle,
          course_level: lvl, level: lvl, credit_hours: int(3, 4),
          short_description: desc.slice(0, 90) + "…", long_description: desc,
          instruction_mode: pick(MODES),
          avg_enrollment: int(40, 340), sections_count: nSec, market_size: int(500, 22000),
          department_id, school_id, college_id, _sections: secIds, _textbooks: tbs,
          available_academic_years: [2025, 2024, 2023],
        });
      });
    });
  });
});

// ---------- lookups / hydration ----------
const byId = (arr, key) => { const m = new Map(); arr.forEach((x) => m.set(x[key], x)); return m; };
const collegeMap = byId(colleges, "college_id");
const schoolMap = byId(schools, "school_id");
const deptMap = byId(departments, "department_id");
const courseMap = byId(courses, "course_id");
const profMap = byId(professors, "professor_id");
const sectionMap = byId(sections, "section_id");

const thinCollege = (c) => c && { college_id: c.college_id, name: c.name, abbreviation: c.abbreviation, city: c.city, state: c.state, latitude: c.latitude, longitude: c.longitude };
const thinSchool = (s) => s && { school_id: s.school_id, name: s.name, code: s.code };
const thinDept = (d) => d && { department_id: d.department_id, name: d.name, code: d.code };

const hydrateCourse = (c) => ({
  course_id: c.course_id, course_code: c.course_code, course_title: c.course_title,
  course_level: c.course_level, level: c.level, credit_hours: c.credit_hours,
  short_description: c.short_description, long_description: c.long_description,
  description: c.long_description, instruction_mode: c.instruction_mode,
  avg_enrollment: c.avg_enrollment, sections_count: c.sections_count, market_size: c.market_size,
  available_academic_years: c.available_academic_years,
  department: thinDept(deptMap.get(c.department_id)),
  school: thinSchool(schoolMap.get(c.school_id)),
  college: thinCollege(collegeMap.get(c.college_id)),
});
const hydrateProf = (p) => ({
  professor_id: p.professor_id, name: p.name, title: p.title, emails: p.emails,
  primary_email: p.primary_email, bio: p.bio,
  department: thinDept(deptMap.get(p.department_id)),
  school: thinSchool(schoolMap.get(p.school_id)),
  college: thinCollege(collegeMap.get(p.college_id)),
});
const hydrateDept = (d) => ({
  department_id: d.department_id, name: d.name, code: d.code,
  school_id: d.school_id, college_id: d.college_id,
  contact_email: d.contact_email, contact_phone: d.contact_phone, website: d.website,
  college: thinCollege(collegeMap.get(d.college_id)), school: thinSchool(schoolMap.get(d.school_id)),
});
const hydrateSchool = (s) => ({
  school_id: s.school_id, name: s.name, code: s.code, college_id: s.college_id,
  website: s.website, contact_email: s.contact_email, contact_phone: s.contact_phone,
  college: thinCollege(collegeMap.get(s.college_id)),
  departments_count: departments.filter((d) => d.school_id === s.school_id).length,
  courses_count: courses.filter((c) => c.school_id === s.school_id).length,
  professors_count: professors.filter((p) => p.school_id === s.school_id).length,
});
const hydrateSection = (s) => {
  const c = courseMap.get(s.course_id);
  return { section_id: s.section_id, section_code: s.section_code, course_code: c?.course_code,
    semester: s.semester, term_year: s.term_year, enrollment: s.enrollment,
    course_id: s.course_id, professor_id: s.professor_id, instruction_mode: s.instruction_mode,
    credit_hours: s.credit_hours,
    course: c ? { course_id: c.course_id, course_code: c.course_code, course_title: c.course_title } : null,
    professor: profMap.get(s.professor_id) ? { professor_id: s.professor_id, name: profMap.get(s.professor_id).name } : null };
};

// ---------- search scoring ----------
// The professor-search page forwards the raw (still percent-encoded) route
// segment, so decode before tokenizing.
function decodeQuery(x) {
  if (!x) return "";
  let out = String(x).replace(/\+/g, " ");
  try { out = decodeURIComponent(out); } catch {}
  return out;
}
const norm = (x) => (x || "").toLowerCase();
function scoreText(q, text) {
  const terms = norm(decodeQuery(q)).split(/\s+/).filter((t) => t.length > 2);
  if (!terms.length) return 0.5;
  const t = norm(text);
  let hits = 0;
  terms.forEach((term) => { if (t.includes(term)) hits += 1; else if (t.includes(term.slice(0, Math.max(4, term.length - 2)))) hits += 0.5; });
  return hits / terms.length;
}

function courseSearch(q, limit) {
  const scored = courses.map((c) => {
    const d = deptMap.get(c.department_id);
    const title = scoreText(q, `${c.course_title} ${c.course_code}`);
    const body = scoreText(q, `${c.long_description} ${d?.name}`);
    const base = Math.min(1, title * 0.65 + body * 0.35);
    const jitter = ((c.course_id * 2654435761) % 1000) / 1000;
    return { c, score: +(0.44 + base * 0.46 + jitter * 0.09).toFixed(4) };
  }).filter((x) => x.score > 0.52).sort((a, b) => b.score - a.score).slice(0, limit);
  return scored.map(({ c, score }) => ({
    ...hydrateCourse(c), score,
    textbooks: c._textbooks,
    sections: c._sections.map((id) => hydrateSection(sectionMap.get(id))),
  }));
}

function summarize(results) {
  const cmap = {}, pubs = {};
  results.forEach((r) => {
    if (r.college) {
      const k = r.college.college_id;
      if (!cmap[k]) cmap[k] = { ...r.college, section_count: 0 };
      cmap[k].section_count += Math.max((r.sections || []).length, 1);
    }
    (r.textbooks || []).forEach((tb) => { if (tb.publisher) pubs[tb.publisher] = (pubs[tb.publisher] || 0) + 1; });
  });
  return { colleges: cmap, college_count: Object.keys(cmap).length, publisher_counts: pubs, result_count: results.length };
}

function profSearch(q, limit) {
  const scored = professors.map((p) => {
    const d = deptMap.get(p.department_id);
    const interests = scoreText(q, (p.research_interests || []).join(" "));
    const body = scoreText(q, `${p.bio} ${d?.name} ${p.title}`);
    const base = Math.min(1, interests * 0.7 + body * 0.3);
    const jitter = ((p.professor_id * 2246822519) % 1000) / 1000;
    return { p, score: +(0.42 + base * 0.47 + jitter * 0.09).toFixed(4) };
  }).filter((x) => x.score > 0.52).sort((a, b) => b.score - a.score).slice(0, limit);
  return scored.map(({ p, score }) => ({ ...hydrateProf(p), score }));
}

const RELIABILITY = ["A", "A", "B", "B", "C", "D"];
function matchesForCourse(course_id) {
  const c = courseMap.get(course_id); if (!c) return [];
  return professors.filter((p) => p.department_id === c.department_id).slice(0, 6).map((p, i) => ({
    id: course_id * 100 + i, professor_id: p.professor_id, professor_name: p.name, professor_title: p.title,
    composite_score: +(0.94 - i * 0.09 - ((p.professor_id % 7) / 100)).toFixed(3),
    source_reliability: RELIABILITY[i % RELIABILITY.length],
    information_accuracy: +(0.9 - i * 0.06).toFixed(2), is_verified: i < 2,
  }));
}
function matchesForProfessor(professor_id) {
  const p = profMap.get(professor_id); if (!p) return [];
  const d = deptMap.get(p.department_id);
  return courses.filter((c) => c.department_id === p.department_id).slice(0, 6).map((c, i) => ({
    id: professor_id * 100 + i, course_id: c.course_id, course_code: c.course_code, course_title: c.course_title,
    department: d?.name,
    composite_score: +(0.93 - i * 0.08 - ((c.course_id % 5) / 100)).toFixed(3),
    source_reliability: RELIABILITY[i % RELIABILITY.length],
    information_accuracy: +(0.88 - i * 0.05).toFixed(2), is_verified: i < 2,
  }));
}

const ADOPTION_LABELS = ["strong", "moderate", "weak", "minimal"];

// ---------- routing ----------
function paginate(arr, q) {
  const limit = Math.min(parseInt(q.get("limit") || "50", 10), 500);
  const offset = parseInt(q.get("offset") || "0", 10);
  return arr.slice(offset, offset + limit);
}

function handle(pathname, q, body) {
  const seg = pathname.split("/").filter(Boolean);
  const [a, b, c] = seg;

  if (a === "health") return { ok: true };
  if (a === "stats") return { colleges: colleges.length, courses: courses.length, professors: professors.length, schools: schools.length, departments: departments.length, sections: sections.length };

  // --- colleges ---
  if (a === "colleges" && b === "states") return [...new Set(colleges.map((x) => x.state))].sort();
  if (a === "colleges" && !b) {
    let out = colleges;
    const s = q.get("search"), city = q.get("city"), states = q.getAll("state");
    if (s) out = out.filter((x) => norm(x.name).includes(norm(s)) || norm(x.abbreviation).includes(norm(s)));
    if (city) out = out.filter((x) => norm(x.city).includes(norm(city)));
    if (states.length) out = out.filter((x) => states.includes(x.state));
    return paginate(out, q);
  }
  if (a === "colleges" && b && c === "adoptions") {
    const id = +b; const label = q.get("label") || "strong";
    const cs = courses.filter((x) => x.college_id === id);
    const idx = ADOPTION_LABELS.indexOf(label);
    const bucket = cs.filter((x) => x.course_id % 4 === idx);
    const items = bucket.map((x) => {
      const tb = x._textbooks[0];
      return {
        adoption_strength: +(0.9 - idx * 0.22 - (x.course_id % 5) / 100).toFixed(2),
        adoption_label: label, section_count: Math.max(1, x.sections_count - idx),
        total_sections: x.sections_count, professor_count: int(1, 4), semester_count: int(1, 6),
        first_semester: "Fall", first_year: 2022, last_semester: "Spring", last_year: 2025,
        has_courseware: x.course_id % 3 === 0,
        course: { course_id: x.course_id, course_code: x.course_code, course_title: x.course_title },
        textbook: tb ? { isbn_13: tb.isbn_13, title: tb.title, publisher: tb.publisher } : null,
      };
    });
    const limit = +(q.get("limit") || 20), offset = +(q.get("offset") || 0);
    return { items: items.slice(offset, offset + limit), total: items.length };
  }
  if (a === "colleges" && b) {
    const col = collegeMap.get(+b); if (!col) return { __404: true };
    const sc = schools.filter((x) => x.college_id === col.college_id);
    const dp = departments.filter((x) => x.college_id === col.college_id);
    const cr = courses.filter((x) => x.college_id === col.college_id);
    const pr = professors.filter((x) => x.college_id === col.college_id);
    const dist = {}; ADOPTION_LABELS.forEach((l, i) => { dist[l] = cr.filter((x) => x.course_id % 4 === i).length; });
    const pct = (n, t) => ({ count: n, total: t, pct: t ? Math.round((n / t) * 100) : 0 });
    return { ...col, schools: sc, departments: dp,
      schools_count: sc.length, departments_count: dp.length, courses_count: cr.length, professors_count: pr.length,
      adoption_distribution: dist,
      data_completeness: {
        descriptions: pct(cr.length, cr.length),
        enrollment: pct(Math.round(cr.length * 0.82), cr.length),
        textbooks: pct(Math.round(cr.length * 0.67), cr.length),
        syllabi: pct(Math.round(cr.length * 0.44), cr.length),
      } };
  }

  // --- schools ---
  if (a === "schools" && !b) {
    let out = schools;
    const s = q.get("search"), col = q.get("college_id");
    if (col) out = out.filter((x) => x.college_id === +col);
    if (s) out = out.filter((x) => norm(x.name).includes(norm(s)) || norm(x.code).includes(norm(s)));
    return paginate(out, q).map(hydrateSchool);
  }
  if (a === "schools" && b) { const s = schoolMap.get(+b); return s ? hydrateSchool(s) : { __404: true }; }

  // --- departments ---
  if (a === "departments" && !b) {
    let out = departments;
    const s = q.get("search"), col = q.get("college_id"), sch = q.get("school_id");
    if (col) out = out.filter((x) => x.college_id === +col);
    if (sch) out = out.filter((x) => x.school_id === +sch);
    if (s) out = out.filter((x) => norm(x.name).includes(norm(s)) || norm(x.code).includes(norm(s)));
    return paginate(out, q).map(hydrateDept);
  }
  if (a === "departments" && b) { const d = deptMap.get(+b); return d ? hydrateDept(d) : { __404: true }; }

  // --- courses ---
  if (a === "courses" && !b) {
    let out = courses;
    const s = q.get("search"), col = q.get("college_id"), sch = q.get("school_id"), dep = q.get("department_id");
    if (col) out = out.filter((x) => x.college_id === +col);
    if (sch) out = out.filter((x) => x.school_id === +sch);
    if (dep) out = out.filter((x) => x.department_id === +dep);
    if (s) out = out.filter((x) => norm(x.course_title).includes(norm(s)) || norm(x.course_code).includes(norm(s)));
    return paginate(out, q).map(hydrateCourse);
  }
  if (a === "courses" && b) {
    const cr = courseMap.get(+b); if (!cr) return { __404: true };
    return { ...hydrateCourse(cr), sections: cr._sections.map((id) => hydrateSection(sectionMap.get(id))).map((s) => ({ ...s, ...sectionMap.get(s.section_id) })), textbooks: cr._textbooks };
  }

  // --- professors ---
  if (a === "professors" && !b) {
    let out = professors;
    const s = q.get("search"), col = q.get("college_id"), sch = q.get("school_id"), dep = q.get("department_id");
    if (col) out = out.filter((x) => x.college_id === +col);
    if (sch) out = out.filter((x) => x.school_id === +sch);
    if (dep) out = out.filter((x) => x.department_id === +dep);
    if (s) out = out.filter((x) => norm(x.name).includes(norm(s)));
    return paginate(out, q).map(hydrateProf);
  }
  if (a === "professors" && b) {
    const p = profMap.get(+b); if (!p) return { __404: true };
    return { ...p, ...hydrateProf(p),
      cv_data: [
        { heading: "Education", items: [{ text: `Ph.D., ${deptMap.get(p.department_id)?.name}, ${pick(["Stanford University","Harvard University","MIT","UC Berkeley","Princeton University"])}`, year: String(int(1995, 2018)) }, { text: `B.A., ${pick(["Yale University","Amherst College","University of Chicago","Oberlin College"])}`, year: String(int(1990, 2012)) }] },
        { heading: "Appointments", items: [{ text: `${p.title}, ${collegeMap.get(p.college_id)?.name}`, year: `${int(2008, 2022)}–present` }, { text: `Visiting Scholar, ${pick(["Max Planck Institute","Institute for Advanced Study","Santa Fe Institute"])}`, year: String(int(2014, 2023)) }] },
        { heading: "Selected Awards", items: [{ text: pick(["NSF CAREER Award","Distinguished Teaching Award","Early Career Research Prize","Provost's Award for Mentorship"]), year: String(int(2016, 2024)) }] },
      ] };
  }

  // --- course sections ---
  if ((a === "course_sections" || a === "course-sections") && !b) {
    let out = sections;
    const cr = q.get("course_id"), pr = q.get("professor_id");
    if (cr) out = out.filter((x) => x.course_id === +cr);
    if (pr) out = out.filter((x) => x.professor_id === +pr);
    return paginate(out, q).map(hydrateSection);
  }
  if ((a === "course_sections" || a === "course-sections") && b) {
    const s = sectionMap.get(+b); if (!s) return { __404: true };
    return { ...s, ...hydrateSection(s) };
  }

  // --- textbooks ---
  if (a === "textbooks" && b === "isbn" && c) { const t = textbooks.find((x) => x.isbn_13 === c); return t || { __404: true }; }
  if (a === "textbooks" && b) {
    // The detail page passes an ISBN-13; fall back to an index for legacy links.
    const t = textbooks.find((x) => x.isbn_13 === b) || textbooks[(+b - 1) % textbooks.length];
    return { ...t, edition_label: t.edition };
  }
  if (a === "textbooks") return paginate(textbooks, q);

  // --- matching ---
  if (a === "matching" && b === "by-course" && c) return matchesForCourse(+c);
  if (a === "matching" && b === "by-professor" && c) return matchesForProfessor(+c);

  // --- vector search ---
  if (a === "vector_search" && b === "search") {
    const k = Math.min(+(body?.s || body?.k || 150), 400);
    const results = courseSearch(body?.q || "", k);
    return { results, summary: summarize(results), query: body?.q };
  }
  if (a === "vector_search" && b === "professors") {
    const k = Math.min(+(body?.s || body?.k || 150), 400);
    return { results: profSearch(body?.q || "", k), query: body?.q };
  }
  if (a === "vector_search" && b === "similar" && c) {
    const src = courseMap.get(+c);
    const results = courseSearch(src ? `${src.course_title} ${src.long_description}` : "", Math.min(+(q.get("s") || 150), 400));
    return { results, summary: summarize(results) };
  }

  return { __404: true };
}

export const counts = () => ({
  colleges: colleges.length,
  schools: schools.length,
  departments: departments.length,
  courses: courses.length,
  professors: professors.length,
  sections: sections.length,
  textbooks: textbooks.length,
});

export { handle };
