#!/usr/bin/env python3
"""
RNLearn — Static Site Generator (tools/build.py)
Generates derived pages and indices from content/posts.json.
Standard library only. Fully idempotent and deterministic.
Supports --check to verify files are up to date.
"""

import sys
import os
import json
import re
import html as html_lib
import datetime
from xml.sax.saxutils import escape as xml_escape

BASE_URL = "https://rakeshnaik1109-cloud.github.io/RNLearn"
SITE_NAME = "RNLearn"
SITE_TAGLINE = "Deep-dive guides, models, and essays across science, economics, and history"
AUTHOR = "Rakesh Naik"
CORRECTIONS_EMAIL = "rakesh_n@cpqct.iitr.ac.in"

CANONICAL_SUBJECTS = [
    "NET & GATE Physics",
    "Science",
    "Research",
    "Technology",
    "AI & Machine Learning",
    "Electronics & Computing",
    "Finance & Economics",
    "History",
    "Geography",
    "Politics & Society",
    "Philosophy & Ideas",
    "Notes"
]

# Planned series. "parts" is the planned total, so a series still being written
# shows "Part 1 of 8" rather than "Part 1 of 1". "label" prefixes part numbers
# where several series are listed together (the glossary).
SERIES = {
    "how-we-came-to-know": {
        "title": "How We Came To Know",
        "parts": 12,
        "label": "Part",
        "lede": "A structured sequence of articles on how we came to know.",
    },
    "how-machines-learned-to-think": {
        "title": "How Machines Learned to Think",
        "parts": 8,
        "label": "AI Part",
        "lede": "An eight-part history of artificial intelligence, from the first dreams of thinking machines to today's AI and where it may lead.",
    },
    "how-we-measured-the-universe": {
        "title": "How We Measured the Universe",
        "parts": 12,
        "label": "Measure Part",
        "lede": "A twelve-part series on how people measured the size of the Earth, the distances to the Moon, Sun and stars, the speed of light, the age of the Earth and the universe, and the size of atoms, with experiments you can try yourself.",
    },
    "making-sense-of-data": {
        "title": "Making Sense of Data",
        "parts": 9,
        "label": "Data Part",
        "lede": "A nine-part series on the statistics used in real experiments, from averages and spread to uncertainty, ANOVA, regression and experimental design, with interactive figures and worked examples.",
    },
    "inside-the-machine": {
        "title": "Inside the Machine",
        "parts": 10,
        "label": "ML Part",
        "lede": "A ten-part series on how machine learning works, from learning from data and classical algorithms to activation and loss functions, optimisers, deep architectures and choosing a model, with interactive playgrounds in every part.",
    },
    "reading-the-picture": {
        "title": "Reading the Picture",
        "parts": 12,
        "label": "Plot Part",
        "lede": "A twelve-part field guide to plots and charts, from bar charts and histograms to box plots, heatmaps, diagnostic plots and machine-learning plots: how to read each one, when to use it, how it can mislead, and Python code to make it yourself.",
    },
    "from-switch-to-supercomputer": {
        "title": "From Switch to Supercomputer",
        "parts": 14,
        "label": "Electronics Part",
        "lede": "A fourteen-part series on electronics, from bits and logic gates through band theory, diodes and transistors to CMOS, chip fabrication, processors and GPUs, with interactive figures and worked problems in every part.",
    },
    "one-word-at-a-time": {
        "title": "One Word at a Time",
        "parts": 6,
        "label": "LLM Part",
        "lede": "A six-part series on how large language models work: from counting words that occur together to tokens, embeddings and attention, choosing each next word, and why the answers are so often right, and sometimes confidently wrong.",
    },
    "minds-that-changed-how-we-know": {
        "title": "Minds That Changed How We Know",
        "parts": 12,
        "label": "Minds Part",
        "lede": "A twelve-part series on the scientists and philosophers who changed how we know, told in pairs and groups around one big question each, from Socrates, Plato and Aristotle to Popper, Kuhn and Turing.",
    },
    "counting-the-ways": {
        "title": "Counting the Ways",
        "parts": 10,
        "label": "StatMech Part",
        "lede": "A ten-part series on statistical mechanics from first principles: how counting the ways atoms can be arranged explains entropy, temperature, the gas laws, free energy, noise, quantum gases, phase transitions and life far from equilibrium, with interactive simulations and worked problems in every part.",
    },
    "waves-of-possibility": {
        "title": "Waves of Possibility",
        "parts": 10,
        "label": "QM Part",
        "lede": "A ten-part series on quantum mechanics from the ground up: light quanta and matter waves, the Schrödinger equation, uncertainty, tunnelling, atoms and spin, entanglement and Bell’s theorem, what it all means and the quantum technologies it powers, with interactive simulations and worked problems in every part.",
    },
    "clockwork-and-the-field": {
        "title": "The Clockwork and the Field",
        "parts": 10,
        "label": "CP Part",
        "lede": "A ten-part series on classical physics: motion, Newton’s laws, energy, rotation, gravity and orbits, oscillations and chaos, waves and sound, electricity and magnetism, Maxwell and light, and what lies beyond Newton, with interactive simulations and worked problems in every part.",
    },
    "forests-of-light": {
        "title": "Forests of Light",
        "parts": 12,
        "label": "Nano Part",
        "lede": "A twelve-part series on nanorods, nanowires and nanocolumns: why their shape changes how they treat light, how they are grown in beakers, sculpted by glancing angle deposition and carved by lithography, and how they are used in coatings, polarisation optics, sensors, Raman spectroscopy, lasers and solar cells, with interactive figures and worked problems in every part.",
    },
    "particles-of-light": {
        "title": "Particles of Light",
        "parts": 12,
        "label": "Photonics Part",
        "lede": "A twelve-part series on quantum photonics from the very basics to the research frontier: what photons are, polarisation qubits, single-photon interference, photon statistics, quantum states of light, light–matter interaction, sources and detectors of single photons, two-photon interference, entanglement, quantum communication and photonic quantum computing, with interactive simulations and worked problems in every part.",
    },
    "when-light-meets-light": {
        "title": "When Light Meets Light",
        "parts": 12,
        "label": "NLO Part",
        "lede": "A twelve-part series on nonlinear optics, from why light usually ignores light to frequency doubling, phase matching, parametric oscillators, the Kerr effect, solitons, frequency combs, Raman scattering, attosecond pulses, quantum light and the newest results from 2020 to 2026, with interactive simulations and worked problems in every part.",
    },
    "memory-from-synapse-to-silicon": {
        "title": "Memory, from Synapse to Silicon",
        "parts": 8,
        "label": "Memory Part",
        "lede": "An eight-part series on memory, from the physics every memory must obey, through how brains and synapses remember, to the materials and chips that store our data and the new memories that try to work like synapses, with interactive figures and worked problems in every part.",
    },
    "rays-and-waves": {
        "title": "Rays and Waves",
        "parts": 12,
        "label": "Optics Part",
        "lede": "A twelve-part series on classical optics from the very basics: what light is, reflection and refraction, lenses, mirrors and optical instruments, light as a wave, interference, diffraction, polarisation, light in matter, coherence, Fourier optics and holography, and lasers, beams and fibres, with interactive figures and worked problems in every part.",
    },
    "language-of-change": {
        "title": "The Language of Change",
        "parts": 10,
        "label": "Calculus Part",
        "lede": "A ten-part series on calculus and Fourier analysis from scratch: rates of change and derivatives, optimisation and Taylor series, integrals and their uses, differential equations, oscillations and the phase plane, complex numbers and phasors, Fourier series, and the Fourier transform and the FFT, with interactive figures and worked problems in every part.",
    },
    "linear-algebra-you-can-see": {
        "title": "Linear Algebra You Can See",
        "parts": 8,
        "label": "Linear Algebra Part",
        "lede": "An eight-part series on linear algebra, built on pictures: vectors, matrices as transformations of space, solving linear systems, determinants, eigenvectors, least squares, the singular value decomposition and PCA, and how linear algebra powers search engines, graphics, machine learning and quantum mechanics, with interactive figures and worked problems in every part.",
    },
    "lifes-machinery": {
        "title": "Life’s Machinery",
        "parts": 12,
        "label": "Life’s Machinery Part",
        "lede": "A twelve-part series on how living things work, from cells, membranes and proteins to energy, DNA, gene expression and its control, cell division, inheritance, evolution, nerve signals and the reading and writing of genomes, with interactive figures and worked problems in every part.",
    },
    "heat-chance-and-entropy": {
        "title": "Heat, Chance and Entropy",
        "parts": 12,
        "label": "Heat Part",
        "lede": "A twelve-part series on classical and applied thermodynamics: temperature, heat as energy, the gas laws, the first law, engines, Carnot’s limit, entropy, refrigerators and heat pumps, how heat moves, phase changes, weather and climate, and energy in the real world, with interactive figures and worked problems in every part.",
    },
    "the-living-planet": {
        "title": "The Living Planet",
        "parts": 10,
        "label": "Living Planet Part",
        "lede": "A ten-part series on how the Earth works: its layered interior, rocks and deep time, plate tectonics, earthquakes, volcanoes, mountains and erosion, ocean currents, the carbon cycle, ice ages, and the long partnership between the planet and life, with interactive figures and worked problems in every part.",
    },
    "the-quantum-world": {
        "title": "The Quantum World",
        "parts": 12,
        "label": "Quantum World Part",
        "lede": "A twelve-part series on quantum physics and the matter it explains: light in packets, matter waves, the wavefunction, tunnelling, atoms, spin, identical particles, chemical bonds, solids and semiconductors, superconductors, entanglement and quantum technology, with interactive figures and worked problems in every part.",
    },
    "electricity-and-magnetism-series": {
        "title": "Electricity and Magnetism",
        "parts": 10,
        "label": "Electricity and Magnetism Part",
        "lede": "A ten-part series on electricity and magnetism, from static charge and electric fields to capacitors, circuits, magnets, electromagnets, induction, the power grid, electromagnetic waves and the electricity of nature and the body, with interactive figures and worked problems in every part.",
    },
    "expanding-universe-series": {
        "title": "The Expanding Universe",
        "parts": 10,
        "label": "The Expanding Universe Part",
        "lede": "A ten-part series on astronomy and cosmology, from the cosmic distance ladder, starlight and the lives of stars to galaxies, Hubble’s law, the cosmic microwave background, the first three minutes, dark matter, dark energy and the cosmic web, with interactive figures and worked problems in every part.",
    },
    "maxwell-on-a-grid": {
        "title": "Maxwell on a Grid",
        "parts": 14,
        "label": "FDTD Part",
        "lede": "A fourteen-part series on the finite-difference time-domain (FDTD) method, from Maxwell’s equations and the Yee cell to stability, absorbing boundaries, 2D and 3D simulations, dispersive metals, periodic structures, far fields, plasmonic nanoparticles and SERS hotspots in silver nanorod arrays, with interactive simulations and tested Python code in every part.",
    },
    "chance-and-evidence-series": {
        "title": "Chance and Evidence",
        "parts": 10,
        "label": "Chance and Evidence Part",
        "lede": "A ten-part series on probability and statistical reasoning, from the rules of chance, Bayes’ rule and the bell curve to sampling, hypothesis tests, the replication crisis, Bayesian inference, causation and decisions under risk, with interactive figures and worked problems in every part.",
    },
    "chemistry-of-everything-series": {
        "title": "The Chemistry of Everything",
        "parts": 10,
        "label": "The Chemistry of Everything Part",
        "lede": "A ten-part series on chemistry, from atoms, the mole and the periodic table to bonds, molecular shapes, states of matter, energy, rates, equilibrium, acids and bases, electrochemistry and carbon chemistry, with interactive figures and worked problems in every part.",
    },
    "how-brains-compute-series": {
        "title": "How Brains Compute",
        "parts": 10,
        "label": "How Brains Compute Part",
        "lede": "A ten-part series on computational neuroscience, from the electrical life of neurons, spikes, synapses and dendrites to the neural code, vision, learning rules, memory networks, reward and decisions, and what brains and machines can learn from each other, with interactive simulations and worked problems in every part.",
    },
    "lasers-and-light-matter-series": {
        "title": "Lasers and Light–Matter Interaction",
        "parts": 10,
        "label": "Lasers and Light–Matter Interaction Part",
        "lede": "A ten-part series on how light and atoms exchange energy and how lasers exploit it, from Einstein’s coefficients, spectral lines and population inversion to optical resonators, laser dynamics, Gaussian beams, pulsed and semiconductor lasers, Rabi oscillations and laser cooling, with interactive simulations and worked problems in every part.",
    },
    "signals-and-information-series": {
        "title": "Signals and Information",
        "parts": 10,
        "label": "Signals and Information Part",
        "lede": "A ten-part series on signal processing and information theory, from signals and systems, sampling and spectral analysis to convolution, digital filters, noise and detection, modulation, Shannon information, channel capacity and error correction, and the Kalman filter, with interactive simulations and worked problems in every part.",
    },
    "maps-and-mapping-series": {
        "title": "Maps and Mapping",
        "parts": 10,
        "label": "Maps and Mapping Part",
        "lede": "A ten-part series on how we map the Earth, from what a map is, latitude and longitude, and map projections to scale, contours and relief, the great trigonometrical surveys, satellite navigation, remote sensing, GIS and spatial analysis, and how maps can mislead, with interactive maps and worked problems in every part.",
    },
    "climates-and-biomes-series": {
        "title": "Climates and Biomes of the World",
        "parts": 10,
        "label": "Climates and Biomes Part",
        "lede": "A ten-part series on why the world has the climates and living landscapes it does, from sunlight and the seasons, the global wind belts and monsoons to rain shadows, classifying climates, deserts, rainforests, the tundra, soils and shifting biomes, with interactive figures and worked problems in every part.",
    },
    "people-on-the-planet-series": {
        "title": "People on the Planet",
        "parts": 10,
        "label": "People on the Planet Part",
        "lede": "A ten-part series on human geography, from how the world population grew and the demographic transition to population pyramids, where people live, migration, the growth of cities, the shape of cities, feeding the world, development and inequality, and a connected world, with interactive figures and worked problems in every part.",
    },
    "water-on-the-land-series": {
        "title": "Water on the Land",
        "parts": 8,
        "label": "Water on the Land Part",
        "lede": "An eight-part series on water on the land, from the drainage basin, infiltration and runoff to storm hydrographs, groundwater, how rivers work, river landforms, floods and flood risk, and water for people, with interactive figures and worked problems in every part.",
    },
    "hazards-and-risk-series": {
        "title": "Hazards and Risk",
        "parts": 8,
        "label": "Hazards and Risk Part",
        "lede": "An eight-part series on natural hazards and disaster risk, from hazard, exposure and vulnerability to earthquake risk, volcanic hazards, tsunamis, tropical cyclones, landslides, droughts and wildfires, and reducing disaster risk, with interactive figures and worked problems in every part.",
    },
    "algorithms-series": {
        "title": "Algorithms: How Computers Solve Problems",
        "parts": 10,
        "label": "Algorithms Part",
        "lede": "A ten-part series on algorithms, from counting steps and big O to searching and sorting, divide and conquer, data structures, graphs and shortest paths, dynamic programming, greedy methods, hard problems and the limits of computation, with interactive figures and worked problems in every part.",
    },
    "learning-without-a-teacher": {
        "title": "Learning Without a Teacher",
        "parts": 10,
        "label": "Learning Without a Teacher Part",
        "lede": "A ten-part series on machine learning beyond labelled examples: finding clusters, mapping high-dimensional data, spotting anomalies and recommending, learning by trial and error with bandits, Markov decision processes and Q-learning, and generating new data with autoencoders, adversarial networks and diffusion models, with interactive figures and worked problems in every part.",
    },
    "networks-and-complex-systems": {
        "title": "Networks and Complex Systems",
        "parts": 8,
        "label": "Networks and Complex Systems Part",
        "lede": "An eight-part series on networks and complex systems, from graphs and degree to small worlds, scale-free networks, epidemics on networks, cascades and tipping points, synchronisation, self-organisation, and robust and fragile networks, with interactive figures and worked problems in every part.",
    },
    "quantum-sensing-series": {
        "title": "Quantum Sensing",
        "parts": 10,
        "label": "Quantum Sensing Part",
        "lede": "A ten-part series on measuring with atoms and light, from the qubit as a probe, Ramsey interferometry and coherence to atomic clocks, atom interferometers, magnetometers, diamond NV centres, squeezed light in gravitational-wave detectors and the quantum limits of measurement, with interactive figures and worked problems in every part.",
    },
    "quantum-computing-series": {
        "title": "Quantum Computing from Scratch",
        "parts": 10,
        "label": "Quantum Computing Part",
        "lede": "A ten-part series on quantum computing from the ground up, from qubits, gates and entangling circuits to the first quantum algorithms, Grover’s search, the quantum Fourier transform, Shor’s factoring algorithm, simulating nature, hardware and quantum error correction, with interactive figures and worked problems in every part.",
    },
    "quantum-communication-series": {
        "title": "Quantum Communication",
        "parts": 10,
        "label": "Quantum Communication Part",
        "lede": "A ten-part series on sending secrets and quantum states with light, from the one-time pad and single photons to the BB84 protocol, privacy amplification, decoy states, entanglement-based keys, twin-field links, hacking, satellites, networks and quantum repeaters, with interactive figures and worked problems in every part.",
    },
    "photonics-on-a-chip-series": {
        "title": "Photonics on a Chip",
        "parts": 10,
        "label": "Photonics on a Chip Part",
        "lede": "A ten-part series on guiding, splitting, switching and detecting light on a chip, from waveguides, couplers and ring resonators to grating couplers, modulators, on-chip lasers, fabrication, data-centre links, optical computing and sensors, with interactive figures and worked problems in every part.",
    },
    "the-solid-state-series": {
        "title": "The Solid State",
        "parts": 10,
        "label": "The Solid State Part",
        "lede": "A ten-part series on why solids are as they are, from the bonds that hold atoms together through crystals, X-rays, vibrations and defects to metals, bands, magnets, superconductors and topological matter, with interactive figures and worked problems in every part.",
    },
    "seeing-the-very-small-series": {
        "title": "Seeing the Very Small",
        "parts": 10,
        "label": "Seeing the Very Small Part",
        "lede": "A ten-part series on microscopes, from the first glass beads through the limit of light, glowing cells and super-resolution to electrons, frozen molecules and needles that feel single atoms, with interactive figures and worked problems in every part.",
    },
    "plasmonics-series": {
        "title": "Plasmonics: Light at the Nanoscale",
        "parts": 10,
        "label": "Plasmonics Part",
        "lede": "A ten-part series on light and metal at the nanoscale: ruby glass, swinging electrons, tuned particles, waves on surfaces, hot spots, single molecules, test strips, antennas and heat, metamaterials and flat lenses, with interactive figures and worked problems in every part.",
    },
    "spectroscopy-series": {
        "title": "Spectroscopy: Reading Light",
        "parts": 10,
        "label": "Spectroscopy Part",
        "lede": "A ten-part series on how light, ions and nuclei tell what the world is made of: dark lines in sunlight, prisms and gratings, colour and concentration, infrared, Fourier transforms, fluorescence, magnetic resonance, mass spectrometry, X-rays and the air of distant planets. Every part has interactive figures, worked problems and checked references.",
    },
    "solving-physics-series": {
        "title": "Solving Physics on a Computer",
        "parts": 10,
        "label": "Solving Physics Part",
        "lede": "A ten-part series on how a computer solves physics: rounding, small steps, orbits, stiff equations, grids, a million unknowns, finite elements, dice, atoms in a box, and how to tell whether a simulation can be trusted. Every part has interactive figures, worked problems and checked references.",
    },
    "topological-physics-series": {
        "title": "Knots in Nature: Topological Physics and Photonics",
        "parts": 10,
        "label": "Topological Physics Part",
        "lede": "A ten-part series on topological physics and photonics, from winding numbers and geometric phases to the quantum Hall effect, chains with end states, Chern numbers, topological insulators, one-way light, topological lasers, vortices, skyrmions, ocean waves and protected qubits, with interactive figures and worked problems in every part.",
    },
    "metamaterials-series": {
        "title": "Metamaterials and Flat Optics: Designing How Waves Behave",
        "parts": 10,
        "label": "Metamaterials Part",
        "lede": "How tiny building blocks give light, sound and heat properties that no natural substance has: negative refraction, cloaks, flat lenses and materials drawn by computers.",
    },
    "nuclear-physics-series": {
        "title": "Nuclear Physics: The Heart of the Atom",
        "parts": 10,
        "label": "Nuclear Physics Part",
        "lede": "What sits in the middle of the atom, why it decays, how it gives energy in reactors and stars, and what radiation does to us.",
    },
    "epidemics-and-immunity-series": {
        "title": "Epidemics and Immunity: How Diseases Spread and How We Stop Them",
        "parts": 10,
        "label": "Epidemics Part",
        "lede": "How diseases spread, how the body fights them, and how vaccines, tests and clear thinking stop them.",
    },
    "seeing-inside-the-body-series": {
        "title": "Seeing Inside the Body: From X-Rays to MRI",
        "parts": 10,
        "label": "Body Part",
        "lede": "How we look into living people without cutting them open: X-rays, CT, ultrasound, MRI, PET and light, with figures in which you reconstruct a hidden object, steer a beam of sound and test a dead salmon.",
    },
    "energy-series": {
        "title": "Energy: How We Power the World",
        "parts": 10,
        "label": "Energy Part",
        "lede": "How we get light, heat and motion from fire, sun, wind, water, rock and batteries, how the grid stays in step, and where it is all going, with figures in which you plan a wind farm, steady the grid and keep a country’s lights on for a week.",
    },
    "secrets-and-codes-series": {
        "title": "Secrets and Codes",
        "parts": 10,
        "label": "Codes Part",
        "lede": "How people have hidden, broken and proved things with letters and numbers, from Caesar’s disc to the lock in your browser and the quantum computer, with figures in which you crack a cipher, run a working Enigma and forge a blockchain.",
    },
    "how-structures-stand-series": {
        "title": "How Structures Stand",
        "parts": 10,
        "label": "Structures Part",
        "lede": "Why houses, arches, bridges and towers stay up, and what makes them fall, from a stone on two others to a structure that designs itself, with figures in which you build a bridge and load it until it breaks.",
    },
    "light-in-living-tissue-series": {
        "title": "Light in Living Tissue: How Light Reads, Moves and Heals Life",
        "parts": 10,
        "label": "Tissue Part",
        "lede": "What light does in milk, skin, blood and brain: how it gets lost, finds tumours, holds molecules, heals and switches nerves, with figures in which you focus light through paint, operate under a blue lamp and watch a molecule walk.",
    },
    "smart-design-series": {
        "title": "Smart Design: When Computers Invent Optics",
        "parts": 10,
        "label": "Design Part",
        "lede": "How one tells a computer a wish and gets back a mirror, a lens or a shape nobody would have drawn: descent, evolution, light run backwards, neural networks and honest tests, with figures in which you let all of them work.",
    },
    "games-and-strategy-series": {
        "title": "Games and Strategy: The Mathematics of Dealing with Others",
        "parts": 10,
        "label": "Games Part",
        "lede": "A ten-part series on game theory: thinking ahead, the prisoner’s dilemma, balance points, bluffing, why cooperation survives, games that evolution plays, auctions, fair division, voting, and matching pupils to schools and kidneys to patients. Every part has figures to play with, worked problems and checked references.",
    },
    "sound-and-music-series": {
        "title": "Sound and Music: The Physics of What We Hear",
        "parts": 10,
        "label": "Sound Part",
        "lede": "A ten-part series on sound: strings, pipes, drums and bells, why instruments differ, why no piano is perfectly in tune, how the ear and the voice work, what rooms do to music, and how sound is used for silence, by bats and in medicine. Most parts have figures you can listen to. Every part has worked problems and checked references.",
    },
    "money-risk-and-time-series": {
        "title": "Money, Risk and Time: The Mathematics of Finance",
        "parts": 10,
        "label": "Finance Part",
        "lede": "A ten-part series on the mathematics behind money: interest, loans, bonds, shares, random prices, spreading risk, the size of a bet, options, crises and the question whether anyone can beat the market. It explains how things work and gives no investment advice. Every part has interactive figures, worked problems and checked references.",
    },
    "semiconductors-and-electronics-series": {
        "title": "Semiconductors and Electronics",
        "parts": 10,
        "label": "Electronics Part",
        "lede": "A ten-part series on electronics from the crystal up: doping, moving charge, diodes, LEDs and solar cells, amplifiers, op-amps, oscillators, converters, power electronics, noise and camera chips, with interactive figures and worked problems in every part.",
    },
    "relativity-series": {
        "title": "Relativity from Scratch",
        "parts": 10,
        "label": "Relativity Part",
        "lede": "A ten-part series on space, time and gravity: why motion cannot be felt, whose now is now, twins, the map of spacetime, E = mc², falling clocks, curved spacetime, black holes and gravitational waves, with interactive figures and worked problems in every part.",
    },
    "flow-series": {
        "title": "Flow: The Physics of Fluids",
        "parts": 10,
        "label": "Flow Part",
        "lede": "A ten-part series on everything that flows: pressure and honey, the number that decides between calm and disorder, vortices, wings, drops, waves, turbulence, and flow from the finest blood vessel to the mantle of the Earth, with interactive figures and worked problems in every part.",
    },
    "chaos-series": {
        "title": "Nonlinear Dynamics and Chaos",
        "parts": 10,
        "label": "Chaos Part",
        "lede": "A ten-part series on exact laws with unpredictable consequences: resting points and tipping points, rhythms that keep themselves, the road to chaos, the Lorenz butterfly, fractals, wandering planets, and how one can forecast and even steer chaos, with interactive figures and worked problems in every part.",
    },
    "time-crystals-series": {
        "title": "Time Crystals and Photonic Time Crystals",
        "parts": 10,
        "label": "Time Crystals Part",
        "lede": "A ten-part series on patterns that repeat in time: first the time crystal as a strange phase of matter, from a forbidden idea to ions, diamonds and liquid crystals, then the photonic time crystal, a material whose changes in time can bend, echo and amplify light, with interactive figures and worked problems in every part.",
    },
    "ultrafast-optics": {
        "title": "Ultrafast Optics",
        "parts": 12,
        "label": "Ultrafast Part",
        "lede": "A twelve-part series on light pulses lasting femtoseconds and attoseconds: what an ultrashort pulse is, dispersion and chirp, mode-locking, compression and measurement, nonlinear optics, amplification, frequency combs, pump-probe spectroscopy, attosecond science and applications, with interactive figures and Python simulations in every part.",
    },
    "display-science-series": {
        "title": "How Screens Make Pictures: The Science of Displays",
        "parts": 11,
        "label": "Display Part",
        "lede": "An eleven-part series on how TV and phone screens make pictures, and how they evolved: light, colour and the eye, the cathode-ray tube, broadcast standards, plasma, liquid crystals and the active matrix, LED backlights and quantum dots, OLED, phone screens, motion and HDR, and microLED, e-paper and headsets, with interactive figures and worked problems in every part.",
    },
}

# The exam section describes its series in tools/exam/chapters.py.
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "exam"))
import chapters as exam_section
SERIES = {**exam_section.series(), **SERIES}

def series_meta(s_id, n_posts=0):
    meta = SERIES.get(s_id, {})
    title = meta.get("title") or s_id.replace("-", " ").title()
    return {
        "title": title,
        "parts": max(meta.get("parts", 0), n_posts),
        "label": meta.get("label", "Part"),
        "lede": meta.get("lede") or f"A structured sequence of articles on {title.lower()}.",
    }

def reading_order(post):
    """Series posts first, grouped by series (in SERIES order) and sorted by part;
    other posts afterwards, newest first."""
    info = post.get("series") or {}
    sid = info.get("id")
    if sid:
        rank = list(SERIES).index(sid) if sid in SERIES else len(SERIES)
        return (0, rank, sid, info.get("part", 999), "")
    d = post.get("date", "0000-00-00")
    inv = "".join(chr(ord("9") - ord(ch) + ord("0")) if ch.isdigit() else ch for ch in d)
    return (1, 0, "", 0, inv)

def slugify(text):
    text = text.lower().strip()
    text = re.sub(r'[\s&/_]+', '-', text)
    text = re.sub(r'[^a-z0-9-]', '', text)
    text = re.sub(r'-+', '-', text)
    return text.strip('-')

def format_date(iso_date):
    try:
        dt = datetime.datetime.strptime(iso_date, "%Y-%m-%d")
        return dt.strftime("%d %B %Y")
    except Exception:
        return iso_date

def replace_region(html, name, content):
    pattern = rf"(<!--\s*build:start\s+{re.escape(name)}\s*-->)(.*?)(<!--\s*build:end\s+{re.escape(name)}\s*-->)"
    replacement = rf"\1\n{content}\n\3"
    new_html, count = re.subn(pattern, replacement, html, flags=re.DOTALL)
    if count == 0:
        return html
    return new_html

def load_manifest(root_dir):
    path = os.path.join(root_dir, "content", "posts.json")
    if not os.path.exists(path):
        return []
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

def render_post_card(post, rel_prefix=""):
    slug = post["slug"]
    title = post["title"]
    summary = post["summary"]
    subject = post["subject"]
    subject_slug = slugify(subject)
    date_str = format_date(post["date"])
    mins = post.get("readingMinutes", 5)
    post_type = post.get("type", "article")

    series_info = post.get("series")
    series_badge = ""
    cta_text = "Read Article →"
    if series_info and isinstance(series_info, dict) and "part" in series_info:
        part_num = series_info["part"]
        total = series_meta(series_info.get("id", "")).get("parts") or part_num
        series_badge = f'<span class="card-part-badge">Part {part_num} of {total}</span>'
        cta_text = f"Read Part {part_num} →"

    tags_html = "".join(
        f'<a href="{rel_prefix}tags/{slugify(t)}.html" class="post-tag">#{t}</a>'
        for t in post.get("tags", [])
    )

    return f"""<article class="post-card">
  <div class="post-meta">
    {series_badge}
    <a href="{rel_prefix}subjects/{subject_slug}.html" class="post-subject-tag" data-subject="{subject_slug}">{subject}</a>
    <span>•</span>
    <time datetime="{post['date']}">{date_str}</time>
    <span>•</span>
    <span>{mins} min read</span>
  </div>
  <h3 class="post-title"><a href="{rel_prefix}articles/{slug}.html">{title}</a></h3>
  <p class="post-summary">{summary}</p>
  <div class="post-footer">
    <div class="post-tags">{tags_html}</div>
    <a href="{rel_prefix}articles/{slug}.html" class="read-more-btn">{cta_text}</a>
  </div>
</article>"""

def render_featured_card(post, rel_prefix=""):
    slug = post["slug"]
    title = post["title"]
    summary = post["summary"]
    subject = post["subject"]
    subject_slug = slugify(subject)
    date_str = format_date(post["date"])
    mins = post.get("readingMinutes", 5)

    return f"""<div class="post-featured-card">
  <div class="post-featured-badge">Featured Essay</div>
  <div class="post-meta">
    <a href="{rel_prefix}subjects/{subject_slug}.html" class="post-subject-tag" data-subject="{subject_slug}">{subject}</a>
    <span>•</span>
    <time datetime="{post['date']}">{date_str}</time>
    <span>•</span>
    <span>{mins} min read</span>
  </div>
  <h2 class="post-title"><a href="{rel_prefix}articles/{slug}.html">{title}</a></h2>
  <p class="post-summary">{summary}</p>
</div>"""

def html_attr(text):
    """Plain text suitable for an HTML attribute (tags stripped, quotes escaped)."""
    text = re.sub(r"<[^>]+>", "", text or "")
    return text.replace("&", "&amp;").replace("&amp;amp;", "&amp;").replace('"', "&quot;")

def render_breadcrumb(items, rel_prefix="../"):
    """items: list of (label, href or None). The last item is the current page."""
    parts = []
    for label, href in items:
        if href:
            parts.append(f'<a href="{rel_prefix}{href}">{label}</a>')
        else:
            parts.append(f'<span aria-current="page">{label}</span>')
    return '<nav class="breadcrumb" aria-label="Breadcrumb">' + '<span class="breadcrumb-sep" aria-hidden="true">›</span>'.join(parts) + '</nav>\n        '

def series_subject(s_posts):
    """The subject most of a series' parts belong to."""
    counts = {}
    for p in s_posts:
        counts[p.get("subject", "")] = counts.get(p.get("subject", ""), 0) + 1
    return max(counts, key=lambda k: (counts[k], k)) if counts else ""

def render_series_card(s_id, pub_posts, rel_prefix="../"):
    meta = series_meta(s_id, len(pub_posts))
    pub_posts = sorted(pub_posts, key=lambda x: (x.get("series") or {}).get("part", 999))
    n_pub, total = len(pub_posts), meta["parts"]
    status = f"{total} parts · complete" if n_pub >= total else f"{n_pub} of {total} parts published"
    first = pub_posts[0]
    latest = max(p.get("date", "") for p in pub_posts)
    minutes = sum(p.get("readingMinutes", 0) for p in pub_posts)
    return f"""<article class="post-card series-card">
  <div class="post-meta">
    <span class="card-part-badge">Series</span>
    <span>{status} · about {max(1, round(minutes / 60))} h of reading</span>
  </div>
  <h3 class="post-title"><a href="{rel_prefix}series/{s_id}.html">{meta["title"]}</a></h3>
  <p class="post-summary">{meta["lede"]}</p>
  <div class="post-footer">
    <a href="{rel_prefix}articles/{first['slug']}.html" class="series-start-link">Start: Part 1, {first['title'].split(':')[0]}</a>
    <a href="{rel_prefix}series/{s_id}.html" class="read-more-btn">All {n_pub} parts →</a>
  </div>
  <div class="series-card-updated">Latest part {format_date(latest)}</div>
</article>"""

def render_subject_shelves(subj, posts, series_map, rel_prefix="../"):
    """Subject page body: a shelf of series cards and a shelf of standalone articles, with filter chips."""
    series_ids = []
    for p in posts:
        sid = (p.get("series") or {}).get("id")
        if sid and sid not in series_ids:
            series_ids.append(sid)
    cards = []
    for sid in series_ids:
        pub = [p for p in series_map.get(sid, []) if not p.get("draft", False)]
        if pub:
            cards.append((max(p.get("date", "") for p in pub), sid, render_series_card(sid, pub, rel_prefix)))
    if subj == exam_section.SUBJECT:
        cards.sort(key=lambda c: list(SERIES).index(c[1]))   # guide, papers, then subjects
    else:
        cards.sort(key=lambda c: (c[0], c[1]), reverse=True)
    standalone = sorted([p for p in posts if not p.get("series")], key=lambda p: (p.get("date", ""), p.get("title", "")), reverse=True)
    n_ser, n_std = len(cards), len(standalone)
    chips = (f'<div class="shelf-filter" role="group" aria-label="Show">'
             f'<button type="button" class="shelf-chip is-active" data-show="all" aria-pressed="true">All</button>'
             f'<button type="button" class="shelf-chip" data-show="series" aria-pressed="false">Series ({n_ser})</button>'
             f'<button type="button" class="shelf-chip" data-show="standalone" aria-pressed="false">Standalone ({n_std})</button></div>')
    blocks = [chips]
    if cards:
        blocks.append('<section class="shelf" data-shelf="series" aria-labelledby="shelf-series"><h2 class="section-title" id="shelf-series">Series</h2>'
                      '<p class="shelf-note">Each series is read in order, part by part. Open one to see only its parts.</p>'
                      '<div class="post-grid">\n' + "\n".join(c[2] for c in cards) + '\n</div></section>')
    if standalone:
        blocks.append('<section class="shelf" data-shelf="standalone" aria-labelledby="shelf-standalone"><h2 class="section-title" id="shelf-standalone">Standalone articles</h2>'
                      '<div class="post-grid">\n' + "\n".join(render_post_card(p, rel_prefix=rel_prefix) for p in standalone) + '\n</div></section>')
    if not cards and not standalone:
        return None, ""
    script = """<script>
(function () {
  var chips = document.querySelectorAll('.shelf-chip'), shelves = document.querySelectorAll('.shelf');
  function show(which) {
    shelves.forEach(function (s) { s.hidden = which !== 'all' && s.getAttribute('data-shelf') !== which; });
    chips.forEach(function (c) { var on = c.getAttribute('data-show') === which; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { show(c.getAttribute('data-show')); if (history.replaceState) history.replaceState(null, '', c.getAttribute('data-show') === 'all' ? location.pathname : '#' + c.getAttribute('data-show')); }); });
  function fromHash() { var h = location.hash.replace('#', ''); show(h === 'series' || h === 'standalone' ? h : 'all'); }
  window.addEventListener('hashchange', fromHash); fromHash();
})();
</script>"""
    summary = " and ".join(x for x in [f"{n_ser} series" if n_ser else "", f"{n_std} standalone article{'s' if n_std != 1 else ''}" if n_std else ""] if x)
    return "\n".join(blocks) + "\n" + script, summary

def generate_listing_page(title, eyebrow, lede, posts, canonical_rel, rel_prefix="../", content_html=None, breadcrumb="", description=None):
    if content_html is not None:
        content = content_html
    elif posts:
        cards = "\n".join(render_post_card(p, rel_prefix=rel_prefix) for p in posts)
        content = f'<div class="post-grid">\n{cards}\n</div>'
    else:
        content = """<div class="empty-state">
  <h2 class="empty-state-title">No articles published yet</h2>
  <p class="empty-state-text">New deep-dive articles are currently being researched and drafted. Check back soon.</p>
</div>"""

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{title} — {SITE_NAME}</title>
  <meta name="description" content="{html_attr(description or lede)}">
  <link rel="canonical" href="{BASE_URL}/{canonical_rel}">
  <link rel="stylesheet" href="{rel_prefix}css/site.css">
  <link rel="stylesheet" href="{rel_prefix}css/print.css" media="print">
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to content</a>

  <header class="site-header">
    <div class="container nav-bar">
      <a class="site-brand" href="{rel_prefix}index.html" aria-label="RNLearn Home">
        <span class="site-brand-badge">RN</span>
        <span>{SITE_NAME}</span>
        <span class="site-brand-tagline">{SITE_TAGLINE}</span>
      </a>

      <nav aria-label="Primary navigation">
        <ul class="nav-menu">
          <li><a class="nav-link" href="{rel_prefix}index.html">Home</a></li>
          <li><a class="nav-link" href="{rel_prefix}search.html">Search</a></li>
          <li><a class="nav-link" href="{rel_prefix}glossary.html">Glossary</a></li>
        </ul>
      </nav>

      <div class="nav-actions">
        <a href="{rel_prefix}search.html" class="btn-icon" aria-label="Search articles">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </a>
        <button id="theme-toggle" class="btn-icon" aria-label="Switch theme">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
        </button>
        <button class="btn-icon nav-toggle" aria-label="Toggle navigation menu" aria-expanded="false">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>
      </div>
    </div>
  </header>

  <main id="main-content">
    <section class="hero">
      <div class="container">
        {breadcrumb}<div class="hero-eyebrow">{eyebrow}</div>
        <h1 class="hero-title">{title}</h1>
        <p class="hero-lede">{lede}</p>
      </div>
    </section>

    <section class="section-block">
      <div class="container">
        {content}
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <h2 class="footer-title">{SITE_NAME}</h2>
          <p style="font-size:0.9rem; max-width:38ch; margin-bottom:1rem;">
            A static notebook for long-form learning articles, derivations, and essays across science, economics, and history.
          </p>
          <p style="font-size:0.82rem; color:var(--ink-muted);">
            Written and maintained by {AUTHOR}.
          </p>
        </div>
        <div>
          <h2 class="footer-title">Explore</h2>
          <ul class="footer-links">
            <li><a class="footer-link" href="{rel_prefix}index.html">Home</a></li>
            <li><a class="footer-link" href="{rel_prefix}search.html">Search</a></li>
            <li><a class="footer-link" href="{rel_prefix}glossary.html">Glossary</a></li>
          </ul>
        </div>
        <div>
          <h2 class="footer-title">More</h2>
          <ul class="footer-links">
            <li><a class="footer-link" href="https://rakeshnaik1109-cloud.github.io/RakeshNaik/">Author Homepage ↗</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <div>© 2026 Rakesh Naik. Content licensed under <a href="https://creativecommons.org/licenses/by/4.0/" rel="license">CC BY 4.0</a>: free to use with attribution.</div>
        <div>Zero tracking · Zero ads · Pure static HTML/CSS/JS.</div>
      </div>
    </div>
  </footer>

  <script src="{rel_prefix}js/site.js"></script>
</body>
</html>"""

def term_slug(text):
    """Anchor id for a glossary term (mirrors termSlug() in js/glossary.js)."""
    import unicodedata
    t = unicodedata.normalize("NFD", text)
    t = "".join(c for c in t if not unicodedata.combining(c)).lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def build_glossary(root_dir, public_posts, files_to_write):
    """Generate js/glossary-data.js and glossary.html from content/glossary.json."""
    path = os.path.join(root_dir, "content", "glossary.json")
    if not os.path.exists(path):
        return
    with open(path, "r", encoding="utf-8") as f:
        entries = json.load(f)

    # 1. Data file used by the tap-to-define pop-ups
    rows = [[e["term"], e["definition"], e.get("forms", [])] for e in entries]
    data_js = ("/* RNLearn glossary data. GENERATED by tools/build.py from content/glossary.json; edit that file instead.\n"
               "   Format: [term, definition, [other forms matched as whole words]] */\n"
               "window.RNLEARN_GLOSSARY = " + json.dumps(rows, ensure_ascii=False, indent=1) + ";\n")
    files_to_write[os.path.join("js", "glossary-data.js")] = data_js

    # 2. Where each term appears (whole-word match in the article text)
    letters = "A-Za-z0-9\u00C0-\u024F\u1E00-\u1EFF"
    texts = {}
    for p in public_posts:
        ap = os.path.join(root_dir, "articles", f"{p['slug']}.html")
        if not os.path.exists(ap):
            continue
        with open(ap, "r", encoding="utf-8") as f:
            h = f.read()
        a, b = h.find("<article"), h.find("</article>")
        h = h[a:b] if a >= 0 and b > a else h
        h = re.sub(r"<script.*?</script>", " ", h, flags=re.S)
        texts[p["slug"]] = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", h))
    # Every run of letters in a whole-word match is itself a whole word of the text,
    # so a set lookup rules out most articles before the regex runs.
    run_rx = re.compile("[" + letters + "]+")
    words = {k: set(run_rx.findall(v.lower())) for k, v in texts.items()}
    order = sorted(public_posts, key=lambda p: (list(SERIES).index((p.get("series") or {}).get("id")) if (p.get("series") or {}).get("id") in SERIES else 99, (p.get("series") or {}).get("part", 999), p.get("date", "")))

    def appears_in(e):
        forms = sorted([e["term"]] + e.get("forms", []), key=len, reverse=True)
        rx = re.compile("(?<![" + letters + "])(" + "|".join(re.escape(x) for x in forms) + ")(?![" + letters + "])", re.I)
        form_runs = [run_rx.findall(x.lower()) for x in forms]
        found = []
        for p in order:
            w = words.get(p["slug"])
            if w is not None and any(w.issuperset(r) for r in form_runs) and rx.search(texts[p["slug"]]):
                part = (p.get("series") or {}).get("part")
                label = f'{series_meta(p["series"].get("id", ""))["label"]} {part}' if part else p["title"]
                found.append(f'<a href="articles/{p["slug"]}.html" title="{xml_escape(p["title"])}">{label}</a>')
        return found

    def sort_key(e):
        import unicodedata
        t = unicodedata.normalize("NFD", e["term"])
        return "".join(c for c in t if not unicodedata.combining(c)).lower()

    groups = {}
    for e in sorted(entries, key=sort_key):
        k = sort_key(e)[:1].upper()
        k = k if k.isalpha() else "#"
        groups.setdefault(k, []).append(e)

    letter_nav = " ".join(f'<a class="gloss-az-link" href="#letter-{k}">{k}</a>' for k in sorted(groups))
    blocks = []
    for k in sorted(groups):
        items = []
        for e in groups[k]:
            used = appears_in(e)
            used_html = f'<div class="gloss-entry-used">Appears in: {", ".join(used)}</div>' if used else ""
            items.append(f'<div class="gloss-entry" id="{term_slug(e["term"])}">\n'
                         f'  <dt class="gloss-entry-term">{xml_escape(e["term"])}</dt>\n'
                         f'  <dd class="gloss-entry-def">{xml_escape(e["definition"])}{used_html}</dd>\n'
                         f'</div>')
        blocks.append(f'<section class="gloss-letter" id="letter-{k}" aria-labelledby="letter-{k}-h">\n'
                      f'<h2 class="gloss-letter-title" id="letter-{k}-h">{k}</h2>\n<dl>\n' + "\n".join(items) + "\n</dl>\n</section>")

    content = (f'<div class="gloss-tools">\n'
               f'  <label class="sr-only" for="gloss-filter">Filter terms</label>\n'
               f'  <input type="search" id="gloss-filter" class="search-input gloss-filter" placeholder="Filter {len(entries)} terms…" autocomplete="off">\n'
               f'  <nav class="gloss-az" aria-label="Jump to letter">{letter_nav}</nav>\n'
               f'  <p id="gloss-count" class="search-meta" aria-live="polite"></p>\n'
               f'</div>\n' + "\n".join(blocks))
    page = generate_listing_page("Glossary", "Reference",
                                 "Plain-English definitions of the technical words used across RNLearn, with links to the articles where each one appears.",
                                 [], "glossary.html", rel_prefix="")
    empty = page[page.index('<div class="empty-state">'):page.index("</div>", page.index('<div class="empty-state">')) + 6]
    page = page.replace(empty, content)
    page = page.replace("</head>", '  <link rel="stylesheet" href="css/article.css">\n</head>', 1)
    page = page.replace("</body>", '  <script src="js/glossary-page.js"></script>\n</body>', 1)
    files_to_write["glossary.html"] = page


def build_site(root_dir, check_mode=False):
    manifest = load_manifest(root_dir)
    # Sort deterministically by date descending, then title ascending
    manifest.sort(key=lambda p: (p.get("date", ""), p.get("title", "")), reverse=True)

    public_posts = [p for p in manifest if not p.get("draft", False)]

    files_to_write = {}

    series_map_all = {}
    for p in manifest:
        sid = (p.get("series") or {}).get("id")
        if sid:
            series_map_all.setdefault(sid, []).append(p)

    # 1. Subject Pages
    subjects_map = {s: [] for s in CANONICAL_SUBJECTS}
    for p in public_posts:
        s = p.get("subject")
        if s in subjects_map:
            subjects_map[s].append(p)
        else:
            subjects_map.setdefault(s, []).append(p)

    for subj, posts in subjects_map.items():
        s_slug = slugify(subj)
        title = subj
        eyebrow = "Subject Archive"
        lede = f"Long-form guides, notes, and analytical pieces exploring {subj.lower()}."
        if subj == "History":
            eyebrow = "Subject Archive • Master Series"
            lede = "How We Came To Know: A 12-part comprehensive journey through the history and philosophy of science from prehistory to modern epistemology."
        elif subj == "Science" and any((x.get("series") or {}).get("id") == "how-we-measured-the-universe" for x in posts):
            eyebrow = "Subject Archive • Series"
            lede = "How We Measured the Universe: a twelve-part series on how people measured the Earth, the Moon, the Sun, the stars, light, time and atoms, with experiments you can try yourself."
            if any((x.get("series") or {}).get("id") == "making-sense-of-data" for x in posts):
                lede += " Making Sense of Data: a nine-part series on the statistics used in real experiments."
            if any((x.get("series") or {}).get("id") == "counting-the-ways" for x in posts):
                lede += " Counting the Ways: a ten-part series on statistical mechanics, from counting microstates to entropy, temperature, free energy, phase transitions, information and life far from equilibrium."
            if any((x.get("series") or {}).get("id") == "waves-of-possibility" for x in posts):
                lede += " Waves of Possibility: a ten-part series on quantum mechanics, from light quanta and matter waves to entanglement, interpretations and quantum computers."
            if any((x.get("series") or {}).get("id") == "clockwork-and-the-field" for x in posts):
                lede += " The Clockwork and the Field: a ten-part series on classical physics, from Galileo’s falling bodies and Newton’s laws to Maxwell’s light and special relativity."
            if any((x.get("series") or {}).get("id") == "particles-of-light" for x in posts):
                lede += " Particles of Light: a twelve-part series on quantum photonics, from what a photon is to single-photon sources and detectors, entanglement, quantum communication and photonic quantum computers."
            if any((x.get("series") or {}).get("id") == "when-light-meets-light" for x in posts):
                lede += " When Light Meets Light: a twelve-part series on nonlinear optics, from Franken’s first frequency-doubled laser beam to attosecond pulses, quantum light and photonic time crystals."
            if any((x.get("series") or {}).get("id") == "memory-from-synapse-to-silicon" for x in posts):
                lede += " Memory, from Synapse to Silicon: an eight-part series on how memory works, from the physics of stable states through brains and synapses to memory chips."
            if any((x.get("series") or {}).get("id") == "rays-and-waves" for x in posts):
                lede += " Rays and Waves: a twelve-part series on classical optics, from reflection, refraction and lenses to interference, diffraction, polarisation, coherence, Fourier optics and lasers."
            if any((x.get("series") or {}).get("id") == "language-of-change" for x in posts):
                lede += " The Language of Change: a ten-part series on calculus and Fourier analysis, from rates of change and derivatives to integrals, differential equations, complex numbers and the fast Fourier transform."
            if any((x.get("series") or {}).get("id") == "linear-algebra-you-can-see" for x in posts):
                lede += " Linear Algebra You Can See: an eight-part series on vectors, matrices, eigenvectors, least squares and the SVD, built on interactive pictures."
            if any((x.get("series") or {}).get("id") == "heat-chance-and-entropy" for x in posts):
                lede += " Heat, Chance and Entropy: a twelve-part series on thermodynamics in practice, from thermometers and Joule’s paddle wheel to engines, Carnot’s limit, heat pumps, weather, climate and energy."
            if any((x.get("series") or {}).get("id") == "the-living-planet" for x in posts):
                lede += " The Living Planet: a ten-part series on Earth science, from the planet’s interior and plate tectonics to earthquakes, volcanoes, oceans, the carbon cycle, ice ages and life."
            if any((x.get("series") or {}).get("id") == "the-quantum-world" for x in posts):
                lede += " The Quantum World: a twelve-part series on quantum physics at work, from light quanta and matter waves to atoms, bonds, solids, superconductors, entanglement and quantum computers."
            if any((x.get("series") or {}).get("id") == "electricity-and-magnetism-series" for x in posts):
                lede += " Electricity and Magnetism: a ten-part series on electricity and magnetism, from static charge, fields and circuits to magnets, induction, the grid, electromagnetic waves and lightning and nerves."
            if any((x.get("series") or {}).get("id") == "expanding-universe-series" for x in posts):
                lede += " The Expanding Universe: a ten-part series on the universe, from distances, starlight and stars to galaxies, the Big Bang, dark matter, dark energy and the cosmic web."
            if any((x.get("series") or {}).get("id") == "chance-and-evidence-series" for x in posts):
                lede += " Chance and Evidence: a ten-part series on probability and evidence, from the rules of chance and Bayes’ rule to sampling, tests, causation and risk."
            if any((x.get("series") or {}).get("id") == "chemistry-of-everything-series" for x in posts):
                lede += " The Chemistry of Everything: a ten-part series on chemistry, from atoms and bonds to energy, equilibrium, acids, batteries and carbon."
            if any((x.get("series") or {}).get("id") == "how-brains-compute-series" for x in posts):
                lede += " How Brains Compute: a ten-part series on how neurons and networks compute, from spikes and synapses to learning, memory and decisions."
            if any((x.get("series") or {}).get("id") == "lasers-and-light-matter-series" for x in posts):
                lede += " Lasers and Light–Matter Interaction: a ten-part series on light–matter interaction and laser physics, from stimulated emission to laser cooling."
            if any((x.get("series") or {}).get("id") == "signals-and-information-series" for x in posts):
                lede += " Signals and Information: a ten-part series on signal processing and information theory, from sampling and filters to Shannon and the Kalman filter."
            if any((x.get("series") or {}).get("id") == "maps-and-mapping-series" for x in posts):
                lede += " Maps and Mapping: a ten-part series on cartography, from projections and contours to GPS, remote sensing and GIS."
            if any((x.get("series") or {}).get("id") == "climates-and-biomes-series" for x in posts):
                lede += " Climates and Biomes of the World: a ten-part series on world climates and biomes, from sunlight and wind belts to deserts, rainforests, tundra and soils."
            if any((x.get("series") or {}).get("id") == "people-on-the-planet-series" for x in posts):
                lede += " People on the Planet: a ten-part series on human geography, from population growth and migration to cities, food and development."
            if any((x.get("series") or {}).get("id") == "water-on-the-land-series" for x in posts):
                lede += " Water on the Land: an eight-part series on hydrology and rivers, from drainage basins and groundwater to floods and water resources."
            if any((x.get("series") or {}).get("id") == "hazards-and-risk-series" for x in posts):
                lede += " Hazards and Risk: an eight-part series on natural hazards, from earthquakes and tsunamis to cyclones, landslides and wildfires, and how to reduce disaster risk."
            if any((x.get("series") or {}).get("id") == "algorithms-series" for x in posts):
                lede += " Algorithms: How Computers Solve Problems: a ten-part series on algorithms, from sorting and shortest paths to dynamic programming, P versus NP and the limits of computation."
            if any((x.get("series") or {}).get("id") == "learning-without-a-teacher" for x in posts):
                lede += " Learning Without a Teacher: a ten-part series on unsupervised, reinforcement and generative learning, from clustering to Q-learning and diffusion models."
            if any((x.get("series") or {}).get("id") == "networks-and-complex-systems" for x in posts):
                lede += " Networks and Complex Systems: an eight-part series on networks and complex systems, from small worlds and hubs to epidemics, tipping points and synchronisation."
            if any((x.get("series") or {}).get("id") == "quantum-sensing-series" for x in posts):
                lede += " Quantum Sensing: a ten-part series on measuring with atoms and light, from Ramsey fringes and atomic clocks to diamond magnetometers, squeezed light and the Heisenberg limit."
            if any((x.get("series") or {}).get("id") == "quantum-computing-series" for x in posts):
                lede += " Quantum Computing from Scratch: a ten-part series that builds quantum computing step by step, from one qubit to Grover’s and Shor’s algorithms, real hardware and error correction."
            if any((x.get("series") or {}).get("id") == "quantum-communication-series" for x in posts):
                lede += " Quantum Communication: a ten-part series on sending secrets and quantum states with light, from the one-time pad and BB84 to satellites, quantum repeaters and the quantum internet."
            if any((x.get("series") or {}).get("id") == "photonics-on-a-chip-series" for x in posts):
                lede += " Photonics on a Chip: a ten-part series on circuits that run on light, from waveguides and ring resonators to modulators, lasers, data links, optical computing and sensors."
            if any((x.get("series") or {}).get("id") == "the-solid-state-series" for x in posts):
                lede += " The Solid State: a ten-part series on why solids are hard, shiny, magnetic or superconducting, from atoms and crystals to topological matter."
            if any((x.get("series") or {}).get("id") == "seeing-the-very-small-series" for x in posts):
                lede += " Seeing the Very Small: a ten-part series on microscopes, from the first glass beads and glowing cells to electron beams and needles that feel single atoms."
            if any((x.get("series") or {}).get("id") == "topological-physics-series" for x in posts):
                lede += " Knots in Nature: a ten-part series on topological physics and photonics, from winding numbers and the quantum Hall effect to one-way light, skyrmions and protected qubits."
            if any((x.get("series") or {}).get("id") == "metamaterials-series" for x in posts):
                lede += " Metamaterials and flat optics: how structure finer than a wave bends, hides and focuses it."
            if any((x.get("series") or {}).get("id") == "nuclear-physics-series" for x in posts):
                lede += " Nuclear physics: the heart of the atom, from radioactivity to reactors and stars."
            if any((x.get("series") or {}).get("id") == "epidemics-and-immunity-series" for x in posts):
                lede += " Epidemics and immunity: how diseases spread and how we stop them."
            if any((x.get("series") or {}).get("id") == "seeing-inside-the-body-series" for x in posts):
                lede += " Seeing inside the body: from X-rays to MRI."
            if any((x.get("series") or {}).get("id") == "energy-series" for x in posts):
                lede += " Energy: how we power the world, from one kilowatt-hour to a whole country."
            if any((x.get("series") or {}).get("id") == "secrets-and-codes-series" for x in posts):
                lede += " Crack a cipher yourself in Secrets and Codes."
            if any((x.get("series") or {}).get("id") == "how-structures-stand-series" for x in posts):
                lede += " Build a bridge and break it in How Structures Stand."
            if any((x.get("series") or {}).get("id") == "light-in-living-tissue-series" for x in posts):
                lede += " Light in living tissue: how light reads, moves and heals life."
            if any((x.get("series") or {}).get("id") == "smart-design-series" for x in posts):
                lede += " Smart Design: a ten-part series on computers that invent optics, from a single film to neural networks that dream up designs."
            if any((x.get("series") or {}).get("id") == "display-science-series" for x in posts):
                lede += " How Screens Make Pictures: an eleven-part series on displays, from the eye and the cathode-ray tube to plasma, LCDs, quantum dots, OLED phones, HDR and microLED."
            if any((x.get("series") or {}).get("id") == "sound-and-music-series" for x in posts):
                lede += " Sound and Music: a ten-part series on strings, pipes, bells, scales, the ear, the voice, concert halls and echoes, with figures you can listen to."
            if any((x.get("series") or {}).get("id") == "plasmonics-series" for x in posts):
                lede += " Plasmonics: a ten-part series on light and metal at the nanoscale, from ruby glass and hot spots to test strips, metamaterials and flat lenses."
            if any((x.get("series") or {}).get("id") == "spectroscopy-series" for x in posts):
                lede += " Spectroscopy: a ten-part series on reading light, from coloured flames and the lines of the Sun to MRI, the weight of proteins, hidden paintings and distant planets."
            if any((x.get("series") or {}).get("id") == "solving-physics-series" for x in posts):
                lede += " Solving Physics on a Computer: a ten-part series, from rounding errors and time steps to finite elements, Monte Carlo and molecular dynamics."
            if any((x.get("series") or {}).get("id") == "semiconductors-and-electronics-series" for x in posts):
                lede += " Semiconductors and Electronics: a ten-part series from a tunable crystal to amplifiers, clocks, chargers and cameras that count electrons."
            if any((x.get("series") or {}).get("id") == "relativity-series" for x in posts):
                lede += " Relativity from Scratch: a ten-part series from ships and light clocks to curved spacetime, black holes and gravitational waves."
            if any((x.get("series") or {}).get("id") == "flow-series" for x in posts):
                lede += " Flow: a ten-part series on the physics of fluids, from honey and blood to vortices, wings, waves and turbulence."
            if any((x.get("series") or {}).get("id") == "chaos-series" for x in posts):
                lede += " Nonlinear Dynamics and Chaos: a ten-part series on tipping points, rhythms, butterflies and fractals, and on forecasting what cannot be foretold for long."
            if any((x.get("series") or {}).get("id") == "time-crystals-series" for x in posts):
                lede += " Time Crystals and Photonic Time Crystals: a ten-part series on matter that keeps its own beat and on materials whose changes in time can echo and amplify light."
            if any((x.get("series") or {}).get("id") == "lifes-machinery" for x in posts):
                lede += " Life’s Machinery: a twelve-part series on how living things work, from cells and proteins to DNA, gene control, inheritance, evolution and genome editing."
            if any((x.get("series") or {}).get("id") == "ultrafast-optics" for x in posts):
                lede += " Ultrafast Optics: a twelve-part series on femtosecond and attosecond light pulses, from what a short pulse is to mode-locking, nonlinear optics, frequency combs and attosecond science."
            if any((x.get("series") or {}).get("id") == "maxwell-on-a-grid" for x in posts):
                lede += " Maxwell on a Grid: a fourteen-part series on the FDTD method for simulating light, from the Yee cell, stability and absorbing boundaries to dispersive metals, plasmonic nanoparticles and SERS hotspots, with Python code."
            if any((x.get("series") or {}).get("id") == "reading-the-picture" for x in posts):
                lede += " Reading the Picture: a twelve-part field guide to plots and charts, from the basics to advanced diagnostic and machine-learning plots, with interactive figures and Python code for every plot."
            if any((x.get("series") or {}).get("id") == "forests-of-light" for x in posts):
                lede += " Forests of Light: a twelve-part series on nanorods, nanowires and nanocolumns, how they are made and how their shape lets them colour, guide, trap and sense light."
        elif subj == "Philosophy & Ideas" and any((x.get("series") or {}).get("id") == "minds-that-changed-how-we-know" for x in posts):
            eyebrow = "Subject Archive • Series"
            lede = "Minds That Changed How We Know: a twelve-part series on scientists and philosophers, from Socrates, Plato and Aristotle to Popper, Kuhn and Turing, with interactive figures that let you try their ideas."
        elif subj == "AI & Machine Learning" and any((x.get("series") or {}).get("id") == "how-machines-learned-to-think" for x in posts):
            eyebrow = "Subject Archive • Series"
            lede = "How Machines Learned to Think: an eight-part history of artificial intelligence, from the first dreams of thinking machines to today’s AI and where it may lead."
            if any((x.get("series") or {}).get("id") == "inside-the-machine" for x in posts):
                lede += " Inside the Machine: a ten-part series on how machine learning works, with interactive playgrounds."
            if any((x.get("series") or {}).get("id") == "one-word-at-a-time" for x in posts):
                lede += " One Word at a Time: a six-part series on how large language models work and why they are accurate."
        elif subj == "Electronics & Computing" and any((x.get("series") or {}).get("id") == "from-switch-to-supercomputer" for x in posts):
            eyebrow = "Subject Archive • Series"
            lede = "From Switch to Supercomputer: a fourteen-part series on electronics, from logic gates and Boolean algebra through semiconductor physics, diodes and transistors to CMOS chips, processors and GPUs, with interactive figures and worked problems."
        elif subj == exam_section.SUBJECT:
            eyebrow = "Subject Archive • Exam preparation"
            lede = "CSIR NET and GATE Physics, chapter by chapter: concepts, formula sheets, shortcuts, previous questions solved step by step, and seventeen full papers as timed mock tests."
        elif subj == "Finance & Economics" and any((x.get("series") or {}).get("id") == "money-risk-and-time-series" for x in posts):
            eyebrow = "Subject Archive • Series"
            lede = "Money, Risk and Time: a ten-part series on the mathematics of finance, from interest and loans to random prices, options, bank runs and the question whether anyone can beat the market."
            if any((x.get("series") or {}).get("id") == "games-and-strategy-series" for x in posts):
                lede += " Games and Strategy: a ten-part series on game theory, from the prisoner’s dilemma and penalty kicks to auctions, voting and kidney exchange."
        posts.sort(key=reading_order)
        shelves, summary = render_subject_shelves(subj, posts, series_map_all)
        if shelves is None:
            html = generate_listing_page(title, eyebrow, lede, posts, f"subjects/{s_slug}.html")
        else:
            crumb = render_breadcrumb([("Home", "index.html"), (subj, None)])
            html = generate_listing_page(title, "Subject", f"{summary.capitalize()}. Choose a series to read it in order, or pick a standalone article.",
                                         posts, f"subjects/{s_slug}.html", content_html=shelves, breadcrumb=crumb, description=lede)
        files_to_write[os.path.join("subjects", f"{s_slug}.html")] = html

    # 2. Tag Pages
    tags_map = {}
    for p in public_posts:
        for t in p.get("tags", []):
            tags_map.setdefault(t, []).append(p)

    for tag, posts in tags_map.items():
        t_slug = slugify(tag)
        title = f"#{tag}"
        eyebrow = "Tag Archive"
        lede = f"Articles and notes indexed under the topic #{tag}."
        posts.sort(key=reading_order)
        html = generate_listing_page(title, eyebrow, lede, posts, f"tags/{t_slug}.html")
        files_to_write[os.path.join("tags", f"{t_slug}.html")] = html

    # 3. Series Pages & Article Series Links
    series_map = {}
    for p in manifest:
        s_info = p.get("series")
        if s_info and isinstance(s_info, dict) and "id" in s_info:
            s_id = s_info["id"]
            series_map.setdefault(s_id, []).append(p)

    for s_id, s_posts in series_map.items():
        s_posts.sort(key=lambda x: (x.get("series") or {}).get("part", 1))
        # Build series page for public posts
        pub_s_posts = [p for p in s_posts if not p.get("draft", False)]
        meta = series_meta(s_id, len(s_posts))
        title = meta["title"]
        eyebrow = "Reading Path Series"
        lede = meta["lede"]
        s_subj = series_subject(pub_s_posts or s_posts)
        crumb = render_breadcrumb([("Home", "index.html"), (s_subj, f"subjects/{slugify(s_subj)}.html"), (title, None)])
        html = generate_listing_page(title, f"Series · {meta['parts']} parts · read in order", lede, pub_s_posts, f"series/{s_id}.html", breadcrumb=crumb)
        files_to_write[os.path.join("series", f"{s_id}.html")] = html

        # Update each article's series banner
        for idx, art in enumerate(s_posts):
            art_slug = art["slug"]
            art_file = os.path.join(root_dir, "articles", f"{art_slug}.html")
            if os.path.exists(art_file):
                with open(art_file, "r", encoding="utf-8") as f:
                    art_html = f.read()

                part_num = (art.get("series") or {}).get("part", idx + 1)
                total_parts = meta["parts"]

                prev_link = ""
                if idx > 0:
                    prev_p = s_posts[idx - 1]
                    prev_link = f'<a href="{prev_p["slug"]}.html">← Part {idx}: {prev_p["title"]}</a>'
                else:
                    prev_link = '<span>First part</span>'

                next_link = ""
                if idx < len(s_posts) - 1:
                    next_p = s_posts[idx + 1]
                    next_link = f'<a href="{next_p["slug"]}.html">Part {idx + 2}: {next_p["title"]} →</a>'
                elif part_num < total_parts:
                    next_link = f'<span>Part {part_num + 1} coming soon</span>'
                else:
                    next_link = '<span>Final part</span>'

                banner_content = f"""<div class="series-banner">
  <div class="series-banner-title"><a href="../subjects/{slugify(s_subj)}.html">{s_subj}</a> › Series: <a href="../series/{s_id}.html">{title}</a> (Part {part_num} of {total_parts})</div>
  <div class="series-banner-links">
    {prev_link}
    {next_link}
  </div>
</div>"""

                art_html = replace_region(art_html, "series-top", banner_content)
                art_html = replace_region(art_html, "series-bottom", banner_content)
                files_to_write[os.path.join("articles", f"{art_slug}.html")] = art_html

    # "How to cite" block in every published article
    for art in public_posts:
        rel = os.path.join("articles", f"{art['slug']}.html")
        if rel in files_to_write:
            art_html = files_to_write[rel]
        else:
            fp = os.path.join(root_dir, rel)
            if not os.path.exists(fp):
                continue
            with open(fp, "r", encoding="utf-8") as f:
                art_html = f.read()
        if "build:start cite" not in art_html:
            continue
        year = (art.get("date") or "2026")[:4]
        url = f"{BASE_URL}/articles/{art['slug']}.html"
        t = html_lib.escape(art["title"])
        key = "naik" + year + re.sub(r"[^a-z]", "", art["slug"].split("-")[0])
        cite = f"""<section class="article-cite" id="cite">
            <h3>How to Cite This Article</h3>
            <p>You are free to share and adapt this article, its figures and its interactive simulations, for any purpose, provided you give appropriate credit. Please cite it as:</p>
            <p class="cite-text">Naik, Rakesh ({year}). “{t}.” <em>RNLearn</em>, {format_date(art.get("date", ""))}. <a href="{url}">{url}</a></p>
            <details>
              <summary>BibTeX</summary>
<pre><code>@misc{{{key},
  author = {{Naik, Rakesh}},
  title  = {{{t}}},
  year   = {{{year}}},
  howpublished = {{RNLearn}},
  url    = {{{url}}},
  note   = {{Licensed under CC BY 4.0}}
}}</code></pre>
            </details>
            <p class="cite-license">Licensed under <a href="https://creativecommons.org/licenses/by/4.0/" rel="license">Creative Commons Attribution 4.0 International (CC BY 4.0)</a>.</p>
          </section>"""
        files_to_write[rel] = replace_region(art_html, "cite", cite)

    # Determine deterministic build timestamp from latest public post, or fixed epoch
    if public_posts:
        latest_iso = public_posts[0].get("updated") or public_posts[0].get("date", "2026-11-12")
    else:
        latest_iso = "2026-11-12"

    try:
        latest_dt = datetime.datetime.strptime(latest_iso, "%Y-%m-%d").replace(tzinfo=datetime.timezone.utc)
    except Exception:
        latest_dt = datetime.datetime(2026, 11, 12, 0, 0, 0, tzinfo=datetime.timezone.utc)

    build_date_iso = latest_dt.strftime("%Y-%m-%d")
    build_date_rfc822 = latest_dt.strftime("%a, %d %b %Y 00:00:00 GMT")

    # 4. Search Index (search-index.json)
    search_records = []
    for p in public_posts:
        search_records.append({
            "slug": p["slug"],
            "url": f"articles/{p['slug']}.html",
            "title": p["title"],
            "summary": p["summary"],
            "subject": p["subject"],
            "tags": p.get("tags", []),
            "date": p["date"],
            "type": p.get("type", "article")
        })
    files_to_write["search-index.json"] = json.dumps(search_records, indent=2, ensure_ascii=False) + "\n"

    # 5. Update index.html generated regions
    index_path = os.path.join(root_dir, "index.html")
    if os.path.exists(index_path):
        with open(index_path, "r", encoding="utf-8") as f:
            index_html = f.read()

        # Featured Post
        featured = next((p for p in public_posts if p.get("featured")), None)
        if featured:
            featured_content = render_featured_card(featured, rel_prefix="")
        elif public_posts:
            featured_content = render_featured_card(public_posts[0], rel_prefix="")
        else:
            featured_content = """<div class="empty-state">
  <h2 class="empty-state-title">No articles published yet</h2>
  <p class="empty-state-text">New deep-dive articles are currently being researched and drafted. Check back soon.</p>
</div>"""
        index_html = replace_region(index_html, "featured-post", featured_content)

        # Latest Posts
        if public_posts:
            posts_content = '<div class="post-grid">\n' + "\n".join(render_post_card(p, rel_prefix="") for p in public_posts[:6]) + '\n</div>'
        else:
            posts_content = """<div class="empty-state">
  <h2 class="empty-state-title">Articles coming soon</h2>
  <p class="empty-state-text">New deep-dive guides and analytical articles are currently in preparation. Check back soon or search by topic.</p>
</div>"""
        index_html = replace_region(index_html, "latest-posts", posts_content)

        # Subjects List
        subjects_html = []
        for s in CANONICAL_SUBJECTS:
            s_slug = slugify(s)
            s_posts_all = subjects_map.get(s, [])
            n_series = len({(p.get("series") or {}).get("id") for p in s_posts_all if p.get("series")})
            n_std = len([p for p in s_posts_all if not p.get("series")])
            bits = ([f"{n_series} series"] if n_series else []) + ([f"{n_std} article{'s' if n_std != 1 else ''}"] if n_std or not n_series else [])
            subjects_html.append(f'<a href="subjects/{s_slug}.html" class="subject-chip" data-subject="{s_slug}"><span class="subject-chip-dot"></span>{s} <span style="opacity:0.6;font-size:0.75rem;">({" · ".join(bits)})</span></a>')
        index_html = replace_region(index_html, "subjects-list", "\n".join(subjects_html))

        # Series List
        series_html = []
        for s_id, s_posts in series_map.items():
            pub_s_count = len([p for p in s_posts if not p.get("draft", False)])
            if pub_s_count > 0:
                meta = series_meta(s_id, len(s_posts))
                title = meta["title"]
                count_txt = f'{meta["parts"]} part series' + ("" if pub_s_count >= meta["parts"] else f' · {pub_s_count} published so far')
                series_html.append(f'<div class="post-card"><h3 class="post-title"><a href="series/{s_id}.html">{title}</a></h3><p class="post-summary">{count_txt}</p></div>')
        if series_html:
            series_block = '<div class="post-grid">\n' + "\n".join(series_html) + '\n</div>'
        else:
            series_block = '<p style="color:var(--ink-muted);font-size:0.9rem;">No reading series active yet.</p>'
        index_html = replace_region(index_html, "series-list", series_block)

        files_to_write["index.html"] = index_html

    # Glossary page and pop-up data
    build_glossary(root_dir, public_posts, files_to_write)

    # Check or Write
    differences = []
    for rel_path, expected_content in files_to_write.items():
        full_path = os.path.join(root_dir, rel_path)
        if not os.path.exists(full_path):
            differences.append(f"Missing file: {rel_path}")
        else:
            with open(full_path, "r", encoding="utf-8") as f:
                existing = f.read()
            if existing != expected_content:
                differences.append(f"Content out of date: {rel_path}")

    if check_mode:
        if differences:
            print(f"FAILED: {len(differences)} generated file(s) are out of date:")
            for d in differences:
                print(f" - {d}")
            sys.exit(1)
        else:
            print("SUCCESS: All generated files are up to date.")
            sys.exit(0)
    else:
        for rel_path, content in files_to_write.items():
            full_path = os.path.join(root_dir, rel_path)
            os.makedirs(os.path.dirname(full_path), exist_ok=True)
            with open(full_path, "w", encoding="utf-8") as f:
                f.write(content)
        print(f"Successfully generated {len(files_to_write)} file(s).")

if __name__ == "__main__":
    check_mode = "--check" in sys.argv
    root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    build_site(root_dir, check_mode=check_mode)
