/* All words on the page. Facts come from src/data.js and the 2026 list; tile sizes: S = 1x1, W = 2x1, L = 2x2. */
const GROUPS = [
  { id: 'y2026', chip: '2026 projects', h: '2026 projects at Rivian', only: 'separate' },
  { id: 'career', chip: 'Experience', h: 'Experience' },
  { id: 'tools', chip: 'Rivian tools', h: 'Earlier tools built at Rivian' },
  { id: 'own', chip: 'Own projects', h: 'Projects of my own' },
  { id: 'skills', chip: 'Skills', h: 'Skills and education' },
  { id: 'fun', chip: 'Off the clock', h: 'Off the clock' },
];

const TILES = [
  /* top of the page */
  { id: 'days', g: 'top', size: 'W', bg: 'peach', sc: 'days', big: '4.4 days', title: 'from event to decision', line: 'Median, down from 33.9 days. Team result.',
    when: 'Rivian, 2026', stats: [['33.9 days', 'median before'], ['4.4 days', 'median now']], text: ['The median time from a drive event to a triage decision fell from 33.9 days to 4.4 days.', 'This is a team result, from the November snapshot.'] },
  { id: 'pile', g: 'top', size: 'S', bg: 'mint', sc: 'pile', big: '80%', title: 'smaller backlog',
    when: 'Rivian, 2022 to now', stats: [['80%', 'backlog cleared'], ['40%', 'faster issue resolution']], text: ['Automated triage workflows cut the backlog by 80% and the time to resolve an issue by 40%, with the team owning triage end to end.'] },
  { id: 'odo', g: 'top', size: 'S', bg: 'butter', sc: 'odo', big: '12+', title: 'years in automotive',
    when: '2012 to now', text: ['Twelve years of automotive controls and software and systems engineering, across autonomous driving, performance evaluation, data platforms and large vehicle software programs.'], bullets: ['Caterpillar, 2012 to 2014', 'General Motors, 2014 to 2022', 'Rivian, 2022 to now'] },

  /* 2026 */
  { id: 'vlm', g: 'y2026', size: 'L', bg: 'lav', sc: 'vlm', title: 'VLM and LLM triage for AEB', line: 'Models read each emergency braking event and label it. Only confident answers are tagged automatically.',
    when: 'Rivian, May to December 2026', stats: [['90%', 'minimum confidence before a label is applied automatically']], text: ['I wrote the design and helped take it from proof of concept to production.', 'The models read drive-data summaries and images from automatic emergency braking events, then write the label to Polaris. Only predictions with at least 90% confidence are tagged automatically.'] },
  { id: 'ldm', g: 'y2026', size: 'W', bg: 'butter', sc: 'sort', big: '98%', say: '98% accurate', title: 'LAVA and LDM ticket triage', note: 'December dry run', line: 'Accuracy on auto-filed tickets, December dry run.',
    when: 'Rivian, October to December 2026', stats: [['98%', 'accuracy on auto-filed tickets'], ['74%', 'of tickets filed on its own']], text: ['I moved LDM ticket classification into scheduled LAVA runs that draw on past tickets and send uncertain cases to a person.', 'In the December dry run it filed 74% of tickets on its own, with 98% accuracy on those.'] },
  { id: 'lava', g: 'y2026', size: 'S', bg: 'mint', sc: 'race', big: '1.5 s', say: '1.5 s to load', title: 'LAVA rulings', line: 'to load, from 25–30 s',
    when: 'Rivian, November to December 2026', stats: [['25–30 s', 'wait before'], ['1.5 s', 'wait now']], text: ['For critical drive events, I created the review checklist, a shared format for decisions and automatic import of finished reviews.', 'Then I made LAVA much faster to use: a reviewer’s picks now load in 1.5 seconds. The animation keeps the two waits in proportion.'] },
  { id: 'core', g: 'y2026', size: 'S', bg: 'peach', sc: 'mail', big: '~60', say: '~60 readers', title: 'Coredump report', line: 'engineers, every week',
    when: 'Rivian, all of 2026', text: ['A weekly coredump triage report goes to about 60 autonomy engineers.', 'I also added stack traces to the dashboard and fixed a version mismatch in the data behind it.'] },
  { id: 'bugs', g: 'y2026', size: 'W', bg: 'pink', sc: 'bugs', big: '50%+', say: '50%+ fewer', title: 'Bug-scanner tickets', note: 'Team result', line: 'Fewer active tickets after a rescan. Team result.',
    when: 'Rivian, August to December 2026', stats: [['50%+', 'drop in active bug-scan tickets']], text: ['I built the path from bug scan to SYSINT ticket, with routing, duplicate detection and false-positive labels, then audited earlier tickets against the current code.', 'The drop is a team result, after rescanning everything older than four weeks.'] },
  { id: 'dash', g: 'y2026', size: 'W', bg: 'mint', sc: 'dash', title: 'Triage quality and Tagging Audit dashboards', line: 'Audit, review queue and accuracy in one place.',
    when: 'Rivian, October to December 2026', text: ['I built the audit, review-queue and accuracy views for the triage team, and coached the team on repeat mistakes.'] },

  /* experience */
  { id: 'role', g: 'career', size: 'F', bg: 'glass', sc: 'team' },
  { id: 'lane', g: 'career', size: 'W', bg: 'lav', sc: 'lane', title: 'Lane localization, General Motors', line: 'Lead Performance Engineer for Super Cruise and Ultra Cruise, 2020 to 2022.',
    when: 'Lead Performance Engineer, General Motors, 2020 to 2022', bullets: ['Led lane-localization performance tuning for Super Cruise (L2+) and Ultra Cruise (L3).', 'Defined localization metrics and evaluation criteria across road geometries, weather and traffic.', 'Built Python analytics to process raw vehicle logs and compare performance across releases.'], stack: ['Python', 'Metrics', 'Super Cruise', 'Ultra Cruise'] },
  { id: 'cvt', g: 'career', size: 'L', bg: 'mint', sc: 'cvt', title: 'Powertrain controls, General Motors', line: 'Powertrain Controls Software Engineer, 2014 to 2019. Inventor of a patented CVT control algorithm, US 10,690,245 B2.',
    when: 'Powertrain Controls Software Engineer, General Motors, 2014 to 2019', stats: [['US 10,690,245 B2', 'Ratio-Drift Control in a CVT']], text: ['I invented and shipped a control algorithm that eliminates ratio drift during cold launches and emergency braking. It runs in production transmissions.'], bullets: ['Principal engineer for CVT control algorithms across the full cycle: design, calibration, validation and release.', 'Built MATLAB and C++ tooling to evaluate large validation datasets.'], stack: ['MATLAB', 'C++', 'Controls'] },
  { id: 'cat', g: 'career', size: 'W', bg: 'butter', sc: 'dig', title: 'Heavy equipment, Caterpillar', line: 'System Software Engineer, 2012 to 2014.',
    when: 'System Software Engineer, Caterpillar, 2012 to 2014', bullets: ['Designed Stateflow models for sensor calibration logic on heavy-equipment platforms.', 'Performed hardware-in-the-loop testing and validation across several machine programs.'], stack: ['Stateflow', 'HIL testing', 'Systems'] },

  /* earlier Rivian tools */
  { id: 'tpfp', g: 'tools', size: 'W', bg: 'pink', sc: 'tpfp', big: '85–90%', title: 'less manual triage', line: 'A pipeline tells true AEB alerts from false ones.',
    when: 'AEB TP/FP triage automation, Rivian', stats: [['85–90%', 'less manual triage'], ['70–80', 'events per person per day, handled by hand before']], text: ['A production Python pipeline classifies true and false positives for perception and planner events.'], stack: ['Python', 'scikit-learn', 'Pandas', 'REST APIs'] },
  { id: 'nlp', g: 'tools', size: 'W', bg: 'butter', sc: 'route', title: 'JIRA issues that route themselves', line: 'Proof of concept: DistilBERT reads an issue and picks its owner.',
    when: 'NLP JIRA issue routing, Rivian', text: ['I wrote the product requirements and built the proof of concept for assigning autonomy features in JIRA with a DistilBERT model.', 'Issues go to the right owner before an engineer touches them.'], stack: ['Python', 'DistilBERT', 'scikit-learn', 'Tkinter'] },
  { id: 'driveq', g: 'tools', size: 'W', bg: 'lav', sc: 'drive', title: 'DriveQ', line: 'Fleet portal that turns drives into new datasets every week.',
    when: 'Fleet assignment and management portal, Rivian', text: ['DriveQ connects MongoDB and Databricks to show utilization, coverage and AV performance for weekend drive programs.'], bullets: ['Sorts triggered log data into its symptoms, started by hand or automatically.', 'Finds root causes with rule-based models over an MCAP streaming service, recently helped by vision-language models that review camera frames and video.', 'Builds datasets from the auto-tagged events every week.'], stack: ['MongoDB', 'Databricks', 'Python', 'REST APIs', 'MCAP', 'VLMs'] },
  { id: 'kpi', g: 'tools', size: 'W', bg: 'peach', sc: 'kpi', title: 'Safety dashboards for leadership', line: 'Phantom braking, false AEB, lane departures and more.',
    when: 'Executive safety KPI dashboards, Rivian', text: ['On-road performance and safety measures for leadership.'], bullets: ['Phantom braking and false-positive AEB per 1,000 miles', 'Lane departures and DTO', 'Disengagements', 'LCoC acceptance rates'], stack: ['Databricks', 'Tableau', 'Streamlit', 'SQL'] },

  /* own projects */
  { id: 'trade', g: 'own', size: 'L', bg: 'mint', sc: 'trade', title: 'Trading lab', line: 'Three tools: an options auto-trader, a backtest engine and a signal bot.',
    when: 'Three personal projects', bullets: ['Options Arena Auto-Trader: turns a Telegram signal into a live options order through Robinhood MCP, with staged rollout and risk guards.', '$100K Options Backtest Engine: tests the arena strategy on real historical options-chain data before any money goes live.', 'Smart Trading Signal Bot: market-structure engine with BOS/CHoCH detection, CVD, multi-timeframe analysis and options strategies.'], stack: ['Python', 'MCP', 'Telegram API', 'Pandas', 'TradingView'], links: [['Signal bot on GitHub', 'https://github.com/hariperla/Smart_Trading_Signal_Bot']] },
  { id: 'jobs', g: 'own', size: 'W', bg: 'lav', sc: 'jobs', title: 'career-ops', line: 'An AI job-search pipeline that scores offers and writes CVs.',
    when: 'Personal project', text: ['A job-search system built on Claude Code. It scores offers, generates CVs, scans job portals and runs agents in batches.'], stack: ['Node.js', 'Claude Code', 'Playwright'], links: [['career-ops on GitHub', 'https://github.com/hariperla/career-ops']] },
  { id: 'lidar', g: 'own', size: 'S', bg: 'peach', sc: 'lidar', title: 'Sensor fusion suite',
    when: 'Personal project', bullets: ['Lidar obstacle detection', 'Radar target generation', 'Unscented Kalman filter', '3D object tracking'], stack: ['C++', 'PCL', 'OpenCV'], links: [['Lidar project on GitHub', 'https://github.com/hariperla/SFND_Lidar_Obstacle_Detection']] },
  { id: 'sdc', g: 'own', size: 'S', bg: 'butter', sc: 'sign', title: 'Self-driving projects',
    when: 'Personal projects', bullets: ['Advanced lane finding', 'CNN traffic-sign classifier', 'A* route planner'], stack: ['Python', 'TensorFlow', 'OpenCV'], links: [['Lane finding on GitHub', 'https://github.com/hariperla/CarND-Advanced-Lane-Finding']] },

  /* skills */
  { id: 'skills', g: 'skills', size: 'F', bg: 'glass', chips: [['Languages', ['Python', 'MATLAB', 'C / C++', 'SQL', 'Luau']], ['AI and ML', ['Pandas', 'scikit-learn', 'NLP, DistilBERT', 'Model evaluation']], ['Data and cloud', ['Databricks', 'Tableau', 'Streamlit', 'MongoDB', 'AWS', 'REST APIs']], ['Autonomy', ['AEB, ACC, HWA', 'KPI design', 'Polaris', 'Foxglove', 'Simulation triage', 'HIL testing', 'Stateflow']], ['Leadership', ['Program management', 'Executive communication', 'PRD and POC writing', 'JIRA', 'Confluence', 'Agile']]] },
  { id: 'cap', g: 'skills', size: 'W', bg: 'butter', sc: 'cap', title: 'M.S., Purdue University', line: 'Electrical and Computer Engineering, 2009 to 2012.', still: 1 },
  { id: 'badge', g: 'skills', size: 'W', bg: 'pink', sc: 'badge', title: 'Two Udacity Nanodegrees', line: 'Self-Driving Car Engineer and Sensor Fusion.', still: 1 },

  /* hobbies */
  { id: 'photo', g: 'fun', size: 'W', bg: 'lav', sc: 'iris', title: 'Photography', still: 1 },
  { id: 'movies', g: 'fun', size: 'S', bg: 'peach', sc: 'clap', title: 'Movies', still: 1 },
  { id: 'hero', g: 'fun', size: 'S', bg: 'sky', sc: 'cape', title: 'Superheroes', still: 1 },
  { id: 'motion', g: 'fun', size: 'S', bg: 'mint', sc: 'curve', title: 'Motion graphics', still: 1 },
  { id: 'web', g: 'fun', size: 'S', bg: 'pink', sc: 'web', title: 'Web design', still: 1 },
  { id: 'auto', g: 'fun', size: 'W', bg: 'butter', sc: 'gears', title: 'Automating repetitive tasks', line: 'At work and personally.', still: 1 },
];
const ROLE = ['Lead a team of 5+ engineers triaging high-impact autonomy issues across AEB, ACC/HWA, PAW, RCTW and BSW, on the road and in simulation.', 'Built the autonomy triage team from zero to seven.', 'Automated triage workflows: 40% faster resolution and an 80% smaller backlog.'];

/* pictures the opening mosaic builds, one letter per colour */
const MOSAIC = [
  ['Hari', ['h...h..ooo..wwww..iiiii','h...h.o...o.w...w...i..','h...h.o...o.w...w...i..','hhhhh.ooooo.wwww....i..','h...h.o...o.w.w.....i..','h...h.o...o.w..w....i..','h...h.o...o.w...w.iiiii']],
  ['Autonomy', ['......hhhhhhhhhh......','.....hwwwwhwwwwhh.....','....hwwwwwhwwwwwhh....','.hhhhhhhhhhhhhhhhhhhhh','bhhhhhhhhhhhhhhhhhhhhr','hhhiiihhhhhhhhhiiihhhh','hhiiwiihhhhhhhiiwiihhh','..iiiii.......iiiii...','...iii.........iii....']],
  ['Photography', ['......iiiiii......','.....iiiiiiii.....','pppppppppppppppppp','pbbpppppppppppprrp','iiiiiiwwwwwwiiiiii','iiiiiwwmmmmwwiiiii','iiiiiwmmiimmwiiiii','iiiiiwmiiwimwiiiii','iiiiiwmmiimmwiiiii','iiiiiwwmmmmwwiiiii','iiiiiiwwwwwwiiiiii','pppppppppppppppppp']],
  ['Movies', ['iiwwiiwwiiwwiiww','wiiwwiiwwiiwwiiw','iiiiiiiiiiiiiiii','oooooooooooooooo','owwwwwwwwwwwwwwo','oooooooooooooooo','owwwwwwoowwwwwwo','owwwwwwoowwwwwwo','oooooooooooooooo','oooooooooooooooo']],
  ['Superheroes', ['rrr.............rrr','rrrrrr.......rrrrrr','rrrrrrrrrrrrrrrrrrr','rrrwwwwrrrrrwwwwrrr','rrwwwwwwrrrwwwwwwrr','rrrwwwwrrrrrwwwwrrr','.rrrrrrrrrrrrrrrrr.','..rrrrrrr.rrrrrrr..','....rrr.....rrr....']],
];
