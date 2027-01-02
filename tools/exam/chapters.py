"""Structure of the exam section: subjects, chapters, series. Used by render.py and tools/build.py."""

SUBJECT = 'NET & GATE Physics'
DATE = '2027-01-02'

# id: (series id, series title, short name, lede, [(code, title, slug, exams, level)])
# exams: N = CSIR NET, G = GATE, NG = both; level: core / advanced (parts A and B of the CSIR syllabus)
SUBJECTS = {
    'mp': ('exam-mathematical-physics-series', 'Mathematical Physics for NET and GATE', 'Mathematical Physics',
           'Vectors, matrices, differential equations, special functions, transforms, complex analysis, probability, Green’s functions, tensors, groups and numerical methods: concepts, formula sheets, shortcuts and solved previous questions.', [
        ('mp1', 'Dimensional Analysis, Vectors and Vector Calculus', 'vectors-and-vector-calculus', 'NG', 'core'),
        ('mp2', 'Matrices and Linear Algebra', 'matrices-and-linear-algebra', 'NG', 'core'),
        ('mp3', 'Ordinary Differential Equations', 'ordinary-differential-equations', 'NG', 'core'),
        ('mp4', 'Special Functions', 'special-functions', 'NG', 'core'),
        ('mp5', 'Fourier Series and Fourier Transforms', 'fourier-series-and-transforms', 'NG', 'core'),
        ('mp6', 'Laplace Transforms and the Delta Function', 'laplace-transforms-and-delta-function', 'NG', 'core'),
        ('mp7', 'Analytic Functions, Taylor and Laurent Series', 'analytic-functions-and-series', 'NG', 'core'),
        ('mp8', 'Residues and Contour Integration', 'residues-and-contour-integration', 'NG', 'core'),
        ('mp9', 'Probability and Statistics', 'probability-and-statistics', 'NG', 'core'),
        ('mp10', 'Partial Differential Equations and Green’s Functions', 'partial-differential-equations-and-greens-functions', 'N', 'advanced'),
        ('mp11', 'Tensors and Group Theory', 'tensors-and-group-theory', 'NG', 'advanced'),
        ('mp12', 'Numerical Methods', 'numerical-methods', 'N', 'advanced')]),
    'cm': ('exam-classical-mechanics-series', 'Classical Mechanics for NET and GATE', 'Classical Mechanics',
           'Newton, Lagrange, Hamilton, orbits, oscillations, rigid bodies, phase space and special relativity: concepts, formula sheets, shortcuts and solved previous questions.', [
        ('cm1', 'Newtonian Dynamics and Non-Inertial Frames', 'newtonian-dynamics', 'NG', 'core'),
        ('cm2', 'Lagrangian Mechanics', 'lagrangian-mechanics', 'NG', 'core'),
        ('cm3', 'Hamiltonian Mechanics, Poisson Brackets and Canonical Transformations', 'hamiltonian-mechanics', 'NG', 'advanced'),
        ('cm4', 'Central Forces and Scattering', 'central-forces-and-scattering', 'NG', 'core'),
        ('cm5', 'Small Oscillations and Normal Modes', 'small-oscillations', 'NG', 'core'),
        ('cm6', 'Rigid Body Dynamics', 'rigid-body-dynamics', 'NG', 'core'),
        ('cm7', 'Phase Space, Stability and Dynamical Systems', 'phase-space-and-stability', 'N', 'advanced'),
        ('cm8', 'Special Theory of Relativity', 'special-relativity', 'NG', 'core')]),
    'em': ('exam-electromagnetism-series', 'Electromagnetic Theory for NET and GATE', 'Electromagnetic Theory',
           'Electrostatics, images, multipoles, magnetism, Maxwell’s equations, waves, waveguides, radiation and relativistic fields: concepts, formula sheets, shortcuts and solved previous questions.', [
        ('em1', 'Electrostatics and Gauss’s Law', 'electrostatics', 'NG', 'core'),
        ('em2', 'Boundary-Value Problems and the Method of Images', 'boundary-value-problems-and-images', 'NG', 'core'),
        ('em3', 'Multipoles, Dielectrics and Capacitors', 'multipoles-and-dielectrics', 'NG', 'core'),
        ('em4', 'Magnetostatics and Magnetic Materials', 'magnetostatics', 'NG', 'core'),
        ('em5', 'Induction, Maxwell’s Equations and Energy Flow', 'induction-and-maxwells-equations', 'NG', 'core'),
        ('em6', 'Electromagnetic Waves in Vacuum and Matter', 'electromagnetic-waves-in-matter', 'NG', 'core'),
        ('em7', 'Reflection, Refraction and Fresnel’s Equations', 'reflection-and-refraction', 'NG', 'core'),
        ('em8', 'Waveguides, Cavities and Transmission Lines', 'waveguides-and-transmission-lines', 'N', 'advanced'),
        ('em9', 'Potentials, Radiation and Antennas', 'radiation', 'NG', 'advanced'),
        ('em10', 'Charged Particles, Gauges and Relativistic Electrodynamics', 'relativistic-electrodynamics', 'NG', 'advanced')]),
    'op': ('exam-optics-series', 'Optics and Lasers for NET and GATE', 'Optics',
           'Interference, coherence, diffraction, polarization, Jones and ray matrices, and lasers: concepts, formula sheets, shortcuts and solved previous questions.', [
        ('op1', 'Interference and Coherence', 'interference-and-coherence', 'NG', 'core'),
        ('op2', 'Diffraction and Resolution', 'diffraction', 'NG', 'core'),
        ('op3', 'Polarization, Jones Matrices and Ray Matrices', 'polarization-jones-and-ray-matrices', 'NG', 'core'),
        ('op4', 'Lasers and Optical Resonators', 'lasers', 'NG', 'advanced')]),
    'qm': ('exam-quantum-mechanics-series', 'Quantum Mechanics for NET and GATE', 'Quantum Mechanics',
           'Wave mechanics, oscillator, operators, hydrogen, spin, perturbation theory, WKB, scattering and identical particles: concepts, formula sheets, shortcuts and solved previous questions.', [
        ('qm1', 'Wave–Particle Duality and the Uncertainty Principle', 'wave-particle-duality', 'NG', 'core'),
        ('qm2', 'One-Dimensional Potentials and Tunnelling', 'one-dimensional-potentials', 'NG', 'core'),
        ('qm3', 'The Harmonic Oscillator', 'harmonic-oscillator', 'NG', 'core'),
        ('qm4', 'Operators, Dirac Notation and Time Evolution', 'operators-and-time-evolution', 'NG', 'core'),
        ('qm5', 'Three Dimensions and the Hydrogen Atom', 'hydrogen-atom', 'NG', 'core'),
        ('qm6', 'Angular Momentum and Spin', 'angular-momentum-and-spin', 'NG', 'core'),
        ('qm7', 'Addition of Angular Momenta', 'addition-of-angular-momenta', 'NG', 'core'),
        ('qm8', 'Time-Independent Perturbation Theory', 'time-independent-perturbation-theory', 'NG', 'core'),
        ('qm9', 'Variational Method and WKB Approximation', 'variational-method-and-wkb', 'NG', 'advanced'),
        ('qm10', 'Time-Dependent Perturbation Theory', 'time-dependent-perturbation-theory', 'NG', 'core'),
        ('qm11', 'Scattering Theory', 'scattering-theory', 'NG', 'advanced'),
        ('qm12', 'Identical Particles and Relativistic Quantum Mechanics', 'identical-particles-and-relativistic-quantum-mechanics', 'NG', 'advanced')]),
    'sm': ('exam-thermal-and-statistical-physics-series', 'Thermodynamics and Statistical Physics for NET and GATE', 'Thermal and Statistical Physics',
           'Laws, potentials, kinetic theory, ensembles, Bose and Fermi gases, phase transitions and random walks: concepts, formula sheets, shortcuts and solved previous questions.', [
        ('sm1', 'Laws of Thermodynamics', 'laws-of-thermodynamics', 'NG', 'core'),
        ('sm2', 'Thermodynamic Potentials and Maxwell Relations', 'thermodynamic-potentials', 'NG', 'core'),
        ('sm3', 'Kinetic Theory and Real Gases', 'kinetic-theory-and-real-gases', 'NG', 'core'),
        ('sm4', 'Microstates and the Microcanonical Ensemble', 'microcanonical-ensemble', 'NG', 'core'),
        ('sm5', 'The Canonical Ensemble', 'canonical-ensemble', 'NG', 'core'),
        ('sm6', 'Grand Canonical Ensemble and Quantum Statistics', 'grand-canonical-ensemble', 'NG', 'core'),
        ('sm7', 'Bose Gas, Condensation and Blackbody Radiation', 'bose-gas-and-blackbody-radiation', 'NG', 'core'),
        ('sm8', 'Fermi Gas', 'fermi-gas', 'NG', 'core'),
        ('sm9', 'Phase Transitions and the Ising Model', 'phase-transitions-and-ising-model', 'NG', 'advanced'),
        ('sm10', 'Random Walk, Diffusion and Brownian Motion', 'random-walk-and-diffusion', 'N', 'advanced')]),
    'el': ('exam-electronics-series', 'Electronics and Experimental Methods for NET and GATE', 'Electronics and Measurement',
           'Diodes, transistors, op-amps, filters, digital logic, converters, error analysis, curve fitting and measuring techniques: concepts, formula sheets, shortcuts and solved previous questions.', [
        ('el1', 'Diodes and Semiconductor Junctions', 'diodes-and-junctions', 'NG', 'core'),
        ('el2', 'Bipolar and Field-Effect Transistors', 'transistors', 'NG', 'core'),
        ('el3', 'Operational Amplifiers', 'operational-amplifiers', 'NG', 'core'),
        ('el4', 'Feedback, Oscillators, Filters and Power Supplies', 'feedback-oscillators-and-filters', 'NG', 'core'),
        ('el5', 'Combinational Logic', 'combinational-logic', 'NG', 'core'),
        ('el6', 'Sequential Logic, Converters and Microprocessors', 'sequential-logic-and-converters', 'NG', 'core'),
        ('el7', 'Optoelectronic and High-Frequency Devices', 'optoelectronic-devices', 'N', 'advanced'),
        ('ex1', 'Error Analysis', 'error-analysis', 'NG', 'core'),
        ('ex2', 'Least Squares, Curve Fitting and the Chi-Square Test', 'curve-fitting-and-chi-square', 'N', 'core'),
        ('ex3', 'Measuring Techniques, Sensors and Lock-in Detection', 'measuring-techniques', 'NG', 'advanced')]),
    'am': ('exam-atomic-and-molecular-physics-series', 'Atomic and Molecular Physics for NET and GATE', 'Atomic and Molecular Physics',
           'Fine and hyperfine structure, coupling schemes, Zeeman and Stark effects, molecular spectra, Raman effect and magnetic resonance: concepts, formula sheets, shortcuts and solved previous questions.', [
        ('am1', 'One-Electron Atoms and Fine Structure', 'one-electron-atoms', 'NG', 'advanced'),
        ('am2', 'Many-Electron Atoms, LS and jj Coupling', 'many-electron-atoms', 'NG', 'advanced'),
        ('am3', 'Zeeman, Paschen–Back and Stark Effects, Hyperfine Structure', 'zeeman-and-stark-effects', 'NG', 'advanced'),
        ('am4', 'Rotational and Vibrational Spectra', 'rotational-and-vibrational-spectra', 'NG', 'advanced'),
        ('am5', 'Electronic Spectra, Raman Effect and the Franck–Condon Principle', 'electronic-and-raman-spectra', 'NG', 'advanced'),
        ('am6', 'Magnetic Resonance, Line Widths and X-ray Spectra', 'resonance-line-widths-and-x-rays', 'NG', 'advanced')]),
    'ss': ('exam-solid-state-physics-series', 'Solid State Physics for NET and GATE', 'Solid State Physics',
           'Crystals, diffraction, phonons, free electrons, bands, semiconductors, magnetism and superconductivity: concepts, formula sheets, shortcuts and solved previous questions.', [
        ('ss1', 'Crystal Structure', 'crystal-structure', 'NG', 'advanced'),
        ('ss2', 'Diffraction and the Reciprocal Lattice', 'diffraction-and-reciprocal-lattice', 'NG', 'advanced'),
        ('ss3', 'Bonding, Elasticity and Defects', 'bonding-elasticity-and-defects', 'NG', 'advanced'),
        ('ss4', 'Phonons and Lattice Specific Heat', 'phonons-and-specific-heat', 'NG', 'advanced'),
        ('ss5', 'Free Electrons, Transport and the Hall Effect', 'free-electrons-and-hall-effect', 'NG', 'advanced'),
        ('ss6', 'Band Theory', 'band-theory', 'NG', 'advanced'),
        ('ss7', 'Semiconductors', 'semiconductors', 'NG', 'advanced'),
        ('ss8', 'Dielectric and Magnetic Properties', 'dielectric-and-magnetic-properties', 'NG', 'advanced'),
        ('ss9', 'Superconductivity, Superfluidity and Soft Order', 'superconductivity-and-superfluidity', 'NG', 'advanced')]),
    'np': ('exam-nuclear-and-particle-physics-series', 'Nuclear and Particle Physics for NET and GATE', 'Nuclear and Particle Physics',
           'Binding energy, shell model, deuteron, decays, reactions, detectors, quarks, symmetries and kinematics: concepts, formula sheets, shortcuts and solved previous questions.', [
        ('np1', 'Nuclear Size, Mass and Binding Energy', 'nuclear-size-and-binding-energy', 'NG', 'advanced'),
        ('np2', 'Nuclear Models', 'nuclear-models', 'NG', 'advanced'),
        ('np3', 'Nuclear Force and the Deuteron', 'nuclear-force-and-deuteron', 'NG', 'advanced'),
        ('np4', 'Alpha, Beta and Gamma Decay', 'nuclear-decays', 'NG', 'advanced'),
        ('np5', 'Nuclear Reactions, Fission and Fusion', 'nuclear-reactions', 'NG', 'advanced'),
        ('np6', 'Detectors and Accelerators', 'detectors-and-accelerators', 'NG', 'advanced'),
        ('np7', 'Elementary Particles and Quarks', 'elementary-particles-and-quarks', 'NG', 'advanced'),
        ('np8', 'Symmetries, Conservation Laws and Relativistic Kinematics', 'symmetries-and-kinematics', 'NG', 'advanced')]),
    'ap': ('exam-general-aptitude-series', 'General Aptitude for NET Part A and GATE GA', 'General Aptitude',
           'Numbers, geometry, data, logic, probability, speed, words and general science: short methods and every previous question of Part A and General Aptitude, solved.', [
        ('ap1', 'Numbers, Percentages and Ratios', 'numbers-percentages-and-ratios', 'NG', 'core'),
        ('ap2', 'Algebra, Geometry and Mensuration', 'algebra-geometry-and-mensuration', 'NG', 'core'),
        ('ap3', 'Data Interpretation', 'data-interpretation', 'NG', 'core'),
        ('ap4', 'Logic, Series and Puzzles', 'logic-and-puzzles', 'NG', 'core'),
        ('ap5', 'Counting, Probability, Speed and Work', 'counting-speed-and-work', 'NG', 'core'),
        ('ap6', 'Words, Shapes and General Science', 'words-shapes-and-general-science', 'NG', 'core')]),
}

GUIDE = ('exam-guide-series', 'Start Here: How to Prepare for NET and GATE Physics',
         'How the two exams work, what was really asked in 17 papers, a study plan, and the general tricks that save minutes in every paper.', [
    ('g1', 'How CSIR NET and GATE Physics Work', 'how-net-and-gate-work'),
    ('g2', 'What Is Asked Most: 17 Papers Counted', 'what-is-asked-most'),
    ('g3', 'A Study Plan That Ends in Mock Tests', 'study-plan'),
    ('g4', 'Solving Faster: Limits, Dimensions and Elimination', 'solving-faster'),
    ('g5', 'Numbers and Formulas to Know by Heart', 'numbers-to-know')])

PAPERS = ('exam-previous-papers-series', 'Previous Papers as Timed Mock Tests',
          'Seventeen complete papers, GATE Physics 2019 to 2026 and CSIR NET June 2015 to June 2019, restated, solved step by step, and playable as timed tests with the real negative marking.',
          ['G2026', 'G2025', 'G2024', 'G2023', 'G2022', 'G2021', 'G2020', 'G2019',
           'CJune2019', 'CDec2018', 'CJune2018', 'CDec2017', 'CJune2017', 'CDec2016', 'CJune2016', 'CDec2015', 'CJune2015'])

CHAPTERS = {c[0]: dict(code=c[0], title=c[1], slug='exam-' + c[2], exams=c[3], level=c[4], subject=s, part=i)
            for s, v in SUBJECTS.items() for i, c in enumerate(v[4], 1)}
GUIDES = {c[0]: dict(code=c[0], title=c[1], slug='exam-' + c[2], part=i) for i, c in enumerate(GUIDE[3], 1)}


def paper_name(p):
    return f'GATE Physics {p[1:]}' if p[0] == 'G' else 'CSIR NET ' + ('June ' if 'June' in p else 'December ') + p[-4:]


def paper_slug(p):
    return f'exam-paper-gate-{p[1:]}' if p[0] == 'G' else 'exam-paper-csir-net-' + ('june-' if 'June' in p else 'december-') + p[-4:]


def series():
    """Entries for SERIES in tools/build.py, in the order in which they are shown."""
    out = {GUIDE[0]: {'title': GUIDE[1], 'parts': len(GUIDE[3]), 'label': 'Guide', 'lede': GUIDE[2]},
           PAPERS[0]: {'title': PAPERS[1], 'parts': len(PAPERS[3]), 'label': 'Paper', 'lede': PAPERS[2]}}
    for s, v in SUBJECTS.items():
        out[v[0]] = {'title': v[1], 'parts': len(v[4]) + 1, 'label': v[2], 'lede': v[3]}
    return out
