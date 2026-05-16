"""Deterministic curriculum-aligned science MCQs: 50 per difficulty level."""

from __future__ import annotations

import random
from typing import Final


def _row(difficulty: str, prompt: str, options: list[str], answer_index: int, seed: int) -> dict[str, object]:
    if len(options) != 4 or answer_index not in range(4):
        raise ValueError("Each question requires four options with answer index in 0-3.")

    rng = random.Random(seed)
    order = list(range(4))
    rng.shuffle(order)
    new_options = [options[i] for i in order]
    new_answer = order.index(answer_index)
    return {
        "difficulty": difficulty,
        "question": prompt,
        "options": new_options,
        "answer": new_answer,
    }


def _pull_block(difficulty: str, text: str, salt_start: int) -> list[dict[str, object]]:
    rows: list[dict[str, object]] = []
    for idx, raw in enumerate(text.strip().splitlines()):
        cleaned = raw.strip()
        if not cleaned or cleaned.startswith("#"):
            continue
        parts = cleaned.split("|")
        if len(parts) != 6:
            raise ValueError(f"Bad row format (expected six fields): {cleaned}")

        stem, opt0, opt1, opt2, opt3, ans_s = parts
        rows.append(_row(difficulty, stem.strip(), [opt0, opt1, opt2, opt3], int(ans_s), salt_start + idx))

    return rows


_CADET_BLOCK: Final[str] = r"""
Which planet is known as the Red Planet?|Earth|Mars|Venus|Jupiter|1
What gas do humans breathe to power cells?|Nitrogen|Oxygen|Methane|Helium|1
Which organ covers the outside of your body completely?|Liver|Skin|Lung|Kidney|1
Plants use sunlight to make sugars in what process?|Respiration|Photosynthesis|Combustion|Osmosis|1
At sea level pure water freezes at about what Celsius?|-10 °C|0 °C|10 °C|32 °C (number only)|1
What force pulls apples toward Earth's center?|Friction|Buoyancy|Gravity|Magnetism|2
Solid liquid and gas are best known examples of what?|Forces|Energies|States of matter|Elements|2
Earth has how many widely recognized natural satellites?|0|1|2|Three or more major moons|1
What molecule is spelled H2O?|Hydrogen gas|Carbon dioxide|Sodium chloride|Water|3
Air pressure is roughly measured using which instrument?|Thermometer|Barometer|Speedometer|Calorimeter|1
What part of a plant takes in most water from soil?|Leaves|Flowers|Roots|Fruit|2
What do we call an animal that eats only plants?|Carnivore|Herbivore|Omnivore|Decomposer|1
What do we call an animal that eats only animals?|Herbivore|Carnivore|Producer|Parasite plant|1
During day clear sky usually looks mainly what color due to scattering?|Red|Yellow|Green|Blue|3
Roughly how long does Earth take to orbit the Sun once?|1 day|1 month|1 year|10 years|2
Roughly how long does Earth take to spin once relative to distant stars?|12 hours|24 hours|1 week|365 days|1
How many chromosomes do healthy humans usually have per body cell (not sperm or egg pairs)?|23|46|92|69|1
Vitamin C deficiency is famously linked to what disease historically on ships?|Rickets|Pellagra|Beriberi|Scurvy|3
The moon's visible illuminated shape changes in a monthly what?|Eclipse|Tide|Sediment cycle|Phase cycle|3
Roughly normal human body temperature in Celsius internally?|About 37 °C|About 43 °C|About 31 °C|About 52 °C|0
Roughly boiling point of pure water at sea level in Celsius?|0 °C|50 °C|100 °C|212 °C|2
Roughly melting point of pure ice at atmospheric pressure Celsius?|-10 °C|0 °C|10 °C|100 °C|1
Roughly atmospheric pressure sea level SI unit used in class is?|Kelvin|Pascal|Mole|Candela|1
Sugar plus oxygen in respiration yields mostly carbon dioxide plus what common product?|Nitrogen|Water vapor only|Hydrogen chloride|Diamond dust|1
Roughly freezing point of Celsius scale definition uses what substance?|Alcohol mercury mix|Ocean salt water|Liquid nitrogen|Pure water|3
Roughly tallest layer of Earth's atmosphere where many satellites orbit?|Troposphere|Stratosphere|Mesosphere|Thermosphere|3
The gas most abundant dry air mole fraction nitrogen or oxygen dominant?|Nitrogen dominates|Oxygen dominates|Carbon dioxide dominates|Argon dominates|0
Roughly ozone layer absorbs much harmful what from Sun?|Infrared warming mainly|Gamma rays exclusively|Much ultraviolet sunlight|Moonlight tides|2
Roughly tides caused mainly gravitational pull of Moon plus what massive body significantly?|Mars|The Sun|Mars satellites|Milky dust|1
Roughly Earth's inner core hottest solid metal mainly inferred?|Liquid rock fully|Nickel alloy mostly|Wood fiber|Sugar crystal|1
Roughly Earth's outer core behavior needed for Earth's magnetic dynamo hypothesis?|Nonmetal glass|Conducting churning fluids|Cold vacuum solids|Sugar liquid|1
Roughly Earth's crust plus upper mantle brittle plates move as what geology idea?|String theory|Tectonic plates|Cloud seeding|Maglev trains|1
Roughly fossil fuels mostly ancient buried what transformed?|Space dust|Dead organisms transformed|Fresh river ice|Volcanic glass only|1
Roughly photosynthesis overall uses carbon dioxide plus water plus light making sugars plus what gas released?|Nitrogen|Oxygen|Neon|Chlorine|1
Roughly plant green pigment name most associated with capturing light?|Hemoglobin|Myoglobin|Chlorophyll|Melanin|2
Roughly smallest unit of life meeting many textbook criteria?|Organ|Tissue|Cell|Atom always|2
Roughly smallest bone in human adult often taught in ear?|Femur|Stapes|Skull cap|Rib 12|1
Roughly largest human organ internal by mass often taught?|Brain|Liver|Appendix only|Pancreas alone|1
Roughly human adult heart chambers count usually taught?|Two|Three|Four|Five|2
Roughly artery typically carries blood mostly away from heart or toward?|Always toward heart|Usually away from heart|Never moves|Only in lungs entirely|1
Roughly vein typically carries blood mostly toward heart or away?|Usually toward heart|Usually away|Only in brain|Only in toes|0
Roughly plant xylem mainly transports water plus minerals upward or sugars down?|Water plus minerals upward mostly|Sugars down only|Gases only|Heat only|0
Roughly plant phloem mainly transports sugars made in leaves where needed or water up?|Sugars distribution mostly|Water only up|Oxygen only|Pollen only|0
Roughly metal spoon feels cold faster than wood at same room temp due mainly?|Different specific heat plus conductivity|Same reason|Wood heavier|Wood magnetic|0
Roughly insulation like jacket reduces heat loss mainly by slowing what?|Conduction convection radiation pathways together|Only chemical bonds|Only sound speed|Only light color|0
Roughly igneous rock forms from cooled what?|Melted material called magma or lava|Only sand burial|Only sea foam|Only wind alone|0
Roughly sedimentary rock often forms from compacted what?|Only diamonds|Layers of sediments|Only meteor iron|Only lava glass only|1
Roughly metamorphic rock forms when existing rock changes due heat pressure fluids?|Yes changes in solid state often|Never changes|Only when melted fully|Only when vaporized|0
Roughly food energy stored chemically plants make animals access via digestion?|Yes chemical potential energy idea|No energy exists|Only nuclear mass defect|Only electric static only|0
Roughly mass differs from weight because weight depends on what extra?|Gravitational field strength|Color|Age|Smell|0
"""


_EXPLORER_BLOCK: Final[str] = r"""
Which organelle often contains DNA in eukaryotes?|Nucleolus only|Mitochondria only|Rough ER only|Nucleus envelope region|3
Roughly lysosomes mainly contain digestive enzymes acidic interior?|Yes|No|Never in animals|Always outside cell|0
Roughly mitochondria aerobic respiration organelle powerhouse nickname?|Yes often taught|Never|Photosynthesis hub|Passive transport only|0
Roughly chloroplast primary site oxygen release in photosynthesis?|Yes mainly|Mitochondria|Nucleolus|Vacuole lipid only|0
Roughly diffusion net movement particles down concentration gradient spontaneous?|Yes net down gradient|Never happens|Against gradient always|Sodium pump never|0
Roughly active transport ATP often needed pumping against gradient yes?|Often yes ATP coupled|Never needs ATP|Gravity only|chemical inertia only|0
Roughly osmosis water movement across selectively permeable membrane relative solutes?|Yes essentially|Only iron movement|Electric arc|Sound waves|0
Roughly enzyme proteins mostly catalyze reactions lowering activation energy yes?|Yes catalysis idea|Raise activation always|Become consumed fully each turnover|Become DNA|0
Roughly photosynthesis converts light plus CO2 plus H2O to sugars releasing O2?|Yes simplified overall|Produces only CO|Makes helium|Does not conserve atoms|0
Roughly cellular respiration sugar plus O2 yields CO2 plus H2O plus ATP net idea?|Yes simplified net|Produces only light|Makes sugar from nothing|Ignores carbon|0
Roughly DNA base adenine pairs with thymine in standard Watson Crick double helix?|Yes A with T|A with C always|A with G always|A with U same helix|0
Roughly DNA base cytosine pairs guanine?|Yes C with G|C with T always|C with A always|C with U same helix|0
Roughly RNA uses uracil instead thymine commonly taught?|Yes often|No never|RNA has thymine same|RNA has no bases|0
Roughly mitochondria maternal inheritance human concept common teaching?|Yes often highlighted|Strictly nuclear only|Males only|Leaves only|0
Roughly aerobic respiration many eukaryotes mitochondria oxidative phosphorylation ATP?|Yes conceptually|Strictly nucleus only|Solely chloroplast|Without membranes|0
Roughly glycolysis cytoplasm splits glucose partly producing pyruvate plus some ATP NADH?|Yes introductory|Strictly lysosome|Solely vacuole|Without enzymes|0
Roughly fermentation anaerobic partial breakdown regenerates NADplus without oxygen final acceptor mitochondria oxidative chain?|Yes rough idea|Sole oxidative phosphorylation|Requires sunlight only|Happens vacuum only|0
Roughly natural selection differential survival reproduction heritable traits?|Yes evolutionary mechanism|Opposite random drift only|Opposite Lamarck scissors|Opposite magnetism selecting|0
Roughly phenotype observable traits influenced genotype environment?|Yes|Only genotype ignores environment|Always identical clones wild|Opposite only weather|0
Roughly homozygous two identical alleles locus autosomal gene example concept?|Yes|Heterozygous identical always|Trivial word only|Chromosome unrelated|0
Roughly heterozygous two different alleles autosomal conceptual?|Yes|Homozygous always different|Incomplete nonsense|Linkage always equal|0
Roughly codon three RNA nucleotide amino acid specification translation block?|Yes concept|Two bases always|Twenty bases|Sugar code only|0
Roughly start codon AUG methionine eukaryotes translation initiation common teaching?|Mostly yes simplification|Always never start|Ends translation|Duplicates ribosome endlessly|0
Roughly ecology population group same species area interbreeding idea?|Yes basic|Different kingdoms intentionally|Opposite community always identical|Individuals never grouped|0
Roughly ecology community interacting populations area?|Yes basic|Opposite ecosystem identical word|Means only geology|Means only astronomy|0
Roughly ecology ecosystem abiotic plus biotic factors energy flow nutrient cycles?|Yes broad sense|Means only fossils|Means only tides|Means only rockets|0
Roughly ecology trophic pyramid energy lost heat between levels typically large losses?|Yes ~10percent rule heuristic|Almost no losses perfect|Increases unbounded|Eliminates entropy|0
Roughly kinetic energy mv squared over two classical non relativistic textbook?|Yes often|mgh gravitational only|Friction heat always zero|Photon rest mass heavy|0
Roughly gravitational potential near Earth surface mgh near constant small heights?|Yes approximate|Momentum always|chemical bonding only|inductive reactance only|0
Roughly work force times displacement cosine angle dot product introductory?|Yes scalar work idea|Torque identical always|Voltage equals work always|Friction never dissipates|0
Roughly power work per time instantaneous limit concept?|Yes|Energy identical word always|Momentum per time irrelevant|Displacement per mass|0
Roughly wavelength times frequency equals wave speed homogeneous medium propagation?|Yes relationship|Additive only|Subtract only|Voltage division only|0
Roughly refraction bending light crossing media speed changes interface?|Yes concept|Reflect always without bend|Never happens coherent|Amplifies spontaneously always|0
Roughly convex lens converges parallel rays introductory geometric optics approximation?|Yes common teaching|Diverges always|No bending|Produces standing sound nodes only|0
Roughly periodic table metals tend lose electrons forming cations introductory?|Yes typical trend|Opposite gain electrons universally|Neutral always|Become noble gases spontaneously|0
Roughly periodic table nonmetals tend gain electrons forming anions introductory?|Often taught trend|Opposite lose universally|Remain neutral always irrelevant|Produce gamma rays spontaneously|0
Roughly periodic trend atomic radius decreases across period left right nuclear charge?|Roughly decreases across period|Increases across period uniformly|Invariant always|Depends only color|0
Roughly periodic trend ionization energy increases across period general many elements?|Often taught generalization|Uniformly decreases opposite|Invariant|Depends only aroma|0
Roughly mole Avogadro count order 6 times 10^23 particles per mole teaching?|Yes order|About 10^12|About 10^3|Exactly 1 always|0
Roughly pH negative log hydrogen ion concentration aqueous scale?|Yes definition level|Positive log always|Mass percent only|Voltage only unrelated|0
Roughly buffers resist pH changes weak acid conjugate base pair concept?|Yes introductory|Raise pH infinitely|Eliminate ions totally|Conduct heat primarily|0
Roughly hydrocarbon methane simplest alkane introductory?|Yes CH4|Methanal instead|Diamond crystal always|Carbon tetra chloride only childhood|0
Roughly alkane saturated single bonds carbon chain introductory?|Yes concept|Triple bonds universally|Pure ionic solids only|Infinite oxidation always|0
Roughly alkene contains carbon carbon double bond introductory?|Yes|Only triple bonds|Only metals|Pure water clusters|0
Roughly fossil record relative dating principles superposition strata younger above older undisturbed?|Often taught first|Older always youngest top always|Opposite never layers|Crystals disprove ages|0
Roughly saturated hydrocarbon alkane fits general formulaCnH2n plus 2 acyclic introductory?|Yes common mnemonic|CnH2n always|CnH2n minus 2 always|CnH exclusively|0
Roughly radioactive half life time half unstable nuclei decay probability teaching?|Yes definition idea|Doubling time always|Zero risk always|Speed of light changes|0
Roughly isotopes same element different neutron counts same proton number?|Yes basic|Different proton same neutrons always|Opposite nonsense|Only artificial never natural|0
Roughly acid donates Hplus ions Bronsted Lowry introductory?|Often taught|Accepts protons always universal|Neither|Only hydroxide always|0
Roughly base accepts Hplus ions Bronsted Lowry introductory?|Often taught|Donates protons always|Neither|Only sodium metal always|0
"""


_PIONEER_BLOCK: Final[str] = r"""
Newton's second law vector form F equals m a in inertial frame classical?|Yes core|F equals m plus a|F equals m over a only rotation|F equals temperature|0
Newton's third law forces equal opposite different bodies interaction pair?|Yes paired forces|Same body always|No reaction exists|Action without reaction always|0
Centripetal acceleration points toward center uniform circular motion introductory?|Yes vector direction|Tangential acceleration equal always|Zero always|Away center always|0
Conservation momentum isolated system no net external impulse classical?|Yes idealization|Always increases|Never vector|Angular never related|0
Conservation energy isolated conservative system without nonconservative work ideal?|Yes textbook ideal|Always increases boundlessly|Heat never exists|Entropy never increases always|0
Ohm's law macroscopic V equals I R simple resistive element model?|Yes introductory model|Always quantum Hall only|Never approximate|Applies superconductors generally always|0
Electric power P equals I V simple resistive circuit relationship?|Yes common|Always I divided V only|Always V squared over I only irrelevant|Zero always|0
Series resistors equivalent resistance sum individual resistances ideal?|Yes introductory|Product always|Reciprocal sum always|Parallel formula identical|0
Parallel resistors reciprocal sum reciprocals equivalent ideal introductory?|Yes|Sum directly always|Geometric mean always|Same series formula|0
Capacitors in parallel equivalent capacitance sum individual ideal introductory?|Yes|Reciprocal sum always|Product always|Same inductor rules|0
Magnetic field due long straight wire falls off roughly proportional inverse distance Ampere-law style result?|Yes proportional one over distance|Exactly one over distance squared like point charge Coulomb|Euclidean taxicab constant|Depends only capacitor voltage|0
Faraday induction changing magnetic flux can induce circulating electric fields EMF qualitative?|Yes induction picture|Magnets forbid copper wires|Flux cannot vary in real life|Voltage requires chemical cells only|0
Snell's law n1 sin theta1 equals n2 sin theta2 refraction planar interface textbook?|Yes introductory form|Specular reflection law identical formula|Lensmaker equation identical|Beer law identical|0
Young double slit shows interference pattern implying wave optics introductory?|Yes wave evidence|Shows only ballistic Newtonian corpuscles|Requires gamma rays exclusively|Demonstrates nucleus splitting|0
Photoelectric effect threshold frequency inconsistent with naive classical wave amplitude-only idea?|Often taught takeaway|Means wave picture fully sufficient classical|Photon energy proportional wavelength only|Trivial thermometer artifact|0
De Broglie wavelength h over p introductory matter-wave relation?|Yes introduced|Momentum always irrelevant to wavelength|Equation applies strictly to sound in air|chemical pH sets wavelength|0
Heisenberg uncertainty couples precision limits of complementary observables introductory?|Yes qualitative lesson|Means exact simultaneous knowledge always|Implies classical trajectories at all scales|Negates energy quantization|0
Schrodinger equation time evolution of quantum amplitudes introductory formalism?|Yes standard mention|Is exclusively Navier Stokes for water|Replaces thermodynamics completely|Forbids probability|0
Pauli exclusion two identical fermions cannot share all quantum numbers introductory?|Yes exclusion idea|Allows unlimited occupancy same state|Means bosons forbidden|Means nucleons have no quantum states|0
Radioactive decay follows exponential decay model large sample introductory?|Yes decay model linear in log scale|Growth always linear in time|Trivial deterministic clock for single atom always|Means half-life meaningless|0
Binding energy nucleus below sum of nucleons indicative of mass-energy defect introductory?|Yes binding concept|Means heavier nucleus always heavier than constituents|Means chemical bonds identical magnitude|Trivial kinetic energy only sign error|0
Fusion combines light nuclei releases energy qualitative Sun core teaching?|Often taught|Trivially absorbs energy always|Solely splits heavy nuclei|Occurs only freezing water|0
Fission splits some heavy nuclei can release energy chain reaction teaching?|Often taught|Solely merges nuclei|Exclusive to biological cells|Friction-only heat source Earth's core simplistic|0
Ideal gas law PV equals nRT introductory idealization?|Yes model|Liquids obey identically all cases|Means speed of sound irrelevant|Means heat capacity zero|0
First law Delta U equals Q minus W energy accounting textbook sign care?|Yes core accounting|Means energy spontaneously created|Sole entropy definition|Means temperature undefined|0
Second law entropy of isolated systems tends toward increase coarse classical wording?|Yes qualitative trend|Trivial reversible macro process always decreases universe entropy mechanically|Means heat never flows downhill temperature|Means work becomes heat impossible|0
Gibbs free energy Delta G equals Delta H minus T Delta S equilibrium spontaneity chemistry?|Yes introductory scaffolding|Means enthalpy never matters|chemical activity irrelevant|Trivial kinematics replacement|0
Le Chatelier system at equilibrium responds to perturbation qualitatively?|Yes heuristic|Solely predicts rate constants exactly|Means catalyst shifts equilibrium arbitrarily|Means solids never matter|0
Arrhenius rate increases with temperature exponential activation energy empirical?|Yes classic model|Means rates never depend on temperature|Means linear only always|Means concentration irrelevant|0
Rate law orders must be determined experimentally not from balanced equation alone introductory?|Yes key lesson|Stoichiometric coefficients always equal orders|Elementary step always overall mechanism|Order always zero|0
Equilibrium constant expression uses activities concentrations raised to stoichiometric powers introductory?|Yes idea|Means reactants always zero at equilibrium|Means rate zero always|Means time reversible microscopically trivial|0
Henderson Hasselbalch approximates buffer pH using pKa plus log ratio weak base over weak acid?|Yes approximate tool|Exact for every concentration without care|Strong acids best buffers always|Means water autoprotolysis irrelevant|0
Michaelis Menten saturating enzyme kinetics hyperbolic v versus S introductory?|Yes common model|Means enzymes never saturate competitive|Competitive inhibitor always raises Vmax|Uncompetitive binds active site only always|0
Central dogma DNA information flows to RNA then protein in many cells introductory?|Yes simplified story|Reverse transcription never exists technologically|Ribosomes synthesize DNA normally|Translation directly copies DNA without RNA|0
PCR amplifies targeted DNA using repeated thermal cycles and polymerase introductory?|Yes amplification idea|Amplifies whole genome always in one cycle|Uses only ligase no polymerase|Requires living cells in tube only|0
CRISPR Cas9 guides programmable DNA cleavage using RNA guide introductory?|Yes biotechnology concept|Strictly random cleavage only|Identical to agarose gel electrophoresis|RNA never participates|0
Hardy Weinberg models allele frequencies unchanging under idealized assumptions introductory?|Yes null model baseline|Means evolution always impossible even as model|Means heterozygote advantage mandatory|Random mating never defined|0
Natural selection evolution mechanism differential reproduction heritable variation?|Core concept|Means offspring always inherit acquired somatic memories directly|Means drift never exists|Means species try to improve teleological|0
Genetic drift allele frequency changes from sampling error especially small populations?|Distinct from adaptive selection|Impossible in finite populations|Means always increases fitness|Means only bacteria|0
Homology indicates traits derived from common ancestry comparative biology?|Shared ancestry explanation|Always means convergent evolution only|Means wings of birds and insects always homologous|Means analogous structures always identical history|0
Parsimony prefers phylogenies with fewer character changes introductory heuristic?|Yes simpler explanation preference|Always guarantees true historical tree|Contradicts likelihood methods always|Means molecular data irrelevant|0
Optical diffraction limits resolve features roughly wavelength scale introductory?|Yes scale argument|Means unlimited visible resolution routine|Means atoms visible in light microscope always|Means electron microscopes use photons only|0
Transmission electron microscope uses electron beams for much smaller wavelengths introductory?|Yes contrast with light optics|Uses visible light exclusively|Identical to optical stereo microscope|Produces MRI signal|0
PCR needs short primers that flank the region to be copied introductory?|Yes primer idea|Requires whole chromosome as single primer|Uses RNA polymerase from translation|Needs host bacterium dividing|0
Darwin finches often illustrate adaptive radiation differing beak traits?|Yes classic example|Means no measurable variation|Myth with zero evidence|Means identical diets always|0
Miller Urey style experiments synthesized some organic molecules from simpler gases introductory caveat model?|Model supports prebiotic chemistry ideas|Means full cell spontaneously formed|certainty solves abiogenesis entirely|shows organic synthesis impossible ever|0
Boltzmann entropy relates log of microstates in statistical mechanics introductory qualitative?|Yes connects probability to entropy|Means entropy unrelated to multiplicity|Means heat never spreads|Means classical mechanics forbids coarse graining|0
Maxwell equations unify electricity and magnetism classical field theory introductory milestone?|Yes landmark framework|Trivial Newton laws only|chemical equilibrium only|biology taxonomy only|0
Planck quantization introduced energy lumps E equals h f explanatory blackbody puzzle introductory?|Yes historical pillar|Means continuous energy always suffices classical|Means photon energy proportional wavelength not frequency|Means atoms have no spectra|0
Hydrogen spectral lines fit Rydberg style formulas introductory atomic structure evidence?|Yes discrete wavelengths evidence|Means continuum only classical|Means nuclear reactions in lamp trivial main effect|Means chemical bonds emit Balmer solely|0
"""


def expected_counts() -> dict[str, int]:
    return {"cadet": len(_pull_block("cadet", _CADET_BLOCK, 0)), "explorer": len(_pull_block("explorer", _EXPLORER_BLOCK, 0)), "pioneer": len(_pull_block("pioneer", _PIONEER_BLOCK, 0))}


def build_all_question_dicts() -> list[dict[str, object]]:
    """Return exactly fifty questions each for cadet, explorer, pioneer."""
    cadet_salt_base = 10_000
    explorer_salt_base = 20_000
    pioneer_salt_base = 30_000

    cadet = _pull_block("cadet", _CADET_BLOCK, cadet_salt_base)
    explorer = _pull_block("explorer", _EXPLORER_BLOCK, explorer_salt_base)
    pioneer = _pull_block("pioneer", _PIONEER_BLOCK, pioneer_salt_base)

    if len(cadet) != 50 or len(explorer) != 50 or len(pioneer) != 50:
        counts = {"cadet": len(cadet), "explorer": len(explorer), "pioneer": len(pioneer)}
        raise RuntimeError(f"Question bank requires 50 entries per difficulty, got {counts}")

    return cadet + explorer + pioneer


__all__ = ["build_all_question_dicts", "expected_counts"]
