import type { BlogPost } from "../types";
import sabahAlEmaratImage from "../assets/blog Sabah Al Emarat .webp";
import isdsPodiumImage from "../assets/blogs/ISDS/podium.webp";
import isdsModeratorsImage from "../assets/blogs/ISDS/moderators.webp";
import isdsRecognitionImage from "../assets/blogs/ISDS/session-recognition.webp";
import diabeticFootImage from "../assets/Diabetic Foot blog .webp";
import internationalConferenceImage from "../assets/International Conference Journals.webp";
import successStoryImage from "../assets/Success Story blog .webp";
import botulinumResearchImage from "../assets/blog.webp";
import advanceThreadImage from "../assets/Advance Thread blog .webp";
import ebdTeachingImage from "../assets/EBD Teaching blog. (2).webp";
import ebdTeachingImage2 from "../assets/EBD Teaching blog..webp";
import ebdTeachingImage3 from "../assets/EBD Teaching blog.webp";
import americanBoardHero from "../assets/blogs/American Board/hero.webp";
import americanBoardSigning from "../assets/blogs/American Board/img2.webp";
import americanBoardTable from "../assets/blogs/American Board/img3.webp";
import germanUniversityImage from "../assets/blogs/germany/signing.webp";
import germanUniversityTeam from "../assets/blogs/germany/team.webp";

export const blogPosts: BlogPost[] = [
  {
    id: "blog-12",
    slug: "german-university-scientific-collaboration-agreement",
    searchTitle: "Agreement with the German University",
    title:
      "Everlast signs a joint scientific collaboration agreement with the German University",
    excerpt:
      "Dr. Christeen Youssef led the signing on 3 February 2026. Everlast and the German University will share knowledge, expertise and best practice in stem cell research and its uses in regenerative medicine.",
    date: "03/02/2026",
    category: "PARTNERSHIP",
    readTime: "2 min",
    image: germanUniversityImage,
    // A portrait phone shot where the ceiling and the air-conditioning grilles
    // take the top half, so a centred crop of a wide frame is mostly ceiling.
    // Anchored near the base, which puts the table, the papers and both
    // signatories in shot. 85% rather than 100% keeps some floor under the table.
    imageFocus: "50% 85%",
    // signing-detail.webp is the same moment as the photograph above, so it is
    // left out.
    figures: [
      {
        section: "a-regional-hub-for-regenerative-medicine",
        image: germanUniversityTeam,
        alt: "Four of those present, at Everlast.",
      },
    ],
    content: `On 3 February 2026, Dr. Christeen Youssef led the signing of a scientific collaboration agreement between Everlast Wellness Medical Center and the German University. The partnership sets up a framework for exchanging scientific knowledge, expertise and best practice in stem cell research and its uses in regenerative medicine.

## Research, training and therapeutic protocols

The agreement covers collaborative research, joint training programmes, and the development of new therapeutic protocols that carry stem cell technologies into clinical practice. Dr. Christeen highlighted the importance of connecting academic research with medical practice, so that discoveries in stem cell biology are translated into treatments that are safe and effective for patients.

The collaboration also opens the way for faculty and student exchanges, joint workshops and shared publications, so that what is learned moves between international scientific communities.

## A regional hub for regenerative medicine

Through this partnership Everlast reinforces its commitment to scientific work, and aims to serve as a regional hub for regenerative medicine research. Dr. Christeen emphasised that the collaboration will extend the centre’s research capability and open access to newer methods, contributing to the development of therapies across a range of medical conditions.

## What the agreement represents

By combining the strengths of Everlast and the German University, the agreement is a step forward for stem cell research, for clinical outcomes, and for international collaboration in a field that is moving quickly. It sets the terms under which the two institutions will work as one research community.`,
  },
  {
    id: "blog-10",
    slug: "american-board-cooperation-agreement",
    searchTitle: "Agreement with the American Board of Education",
    title:
      "Everlast signs a joint scientific research and training agreement with the American Board of Education",
    excerpt:
      "Dr. Christeen Youssef led the signing in Abu Dhabi on 9 February 2026. The agreement covers research, professional training and the clinical use of modern medical technology at Everlast Wellness Medical Center.",
    date: "09/02/2026",
    category: "PARTNERSHIP",
    readTime: "2 min",
    image: americanBoardHero,
    figures: [
      {
        section: "evidence-based-practice-applied",
        image: americanBoardSigning,
        alt: "Dr. Christeen Youssef signing the cooperation agreement with the American Board of Education in Abu Dhabi.",
      },
      {
        section: "what-the-agreement-means-for-everlast",
        image: americanBoardTable,
        alt: "Both parties at the table during the signing at Everlast.",
      },
    ],
    content: `On 9 February 2026, Dr. Christeen Youssef led the signing of a joint scientific and educational cooperation agreement between Everlast Wellness Medical Center and the American Board of Education in the Emirate of Abu Dhabi. The partnership formalises Everlast’s role in scientific research, professional training and the use of modern medical technology, and gives local and international experts a framework for working together.

## Evidence-based practice, applied

Under Dr. Christeen’s leadership, Everlast combines evidence-based clinical practice with work in tissue engineering and regenerative medicine. The centre develops therapies, conducts clinical research, and trains medical professionals in current protocols, so that practitioners and patients both benefit from up-to-date approaches in the field.

## Education, workshops and mentorship

The agreement also sets out the centre’s role in education: workshops, seminars and specialised training programmes designed to raise the skills of healthcare professionals in the UAE and beyond. Through knowledge exchange, mentorship and research collaboration, the partnership supports a new generation of clinicians and researchers in modern regenerative therapies.

## What the agreement means for Everlast

The collaboration reinforces the centre’s commitment to academic work, clinical research, and international educational and research standards. It also supports Abu Dhabi’s place as a hub for medical science and regenerative therapy in the region.`,
  },
  {
    id: "blog-13",
    slug: "isds-regenerative-dermatology-leadership",
    searchTitle: "Regenerative dermatology at ISDS 2025",
    title:
      "International scientific leadership in regenerative dermatology at the 44th ISDS Annual Meeting",
    excerpt:
      "At the annual meeting of the International Society for Dermatologic and Aesthetic Surgery in Abu Dhabi, Dr. Christeen Youssef gave a lecture and hosted a conference on stem cell therapy and regenerative dermatology.",
    // The month alone. The meeting ran from 16 to 18 October 2025, and nobody has
    // confirmed which day she spoke. Write it as DD/MM/YYYY once it is known.
    date: "10/2025",
    category: "CONFERENCE",
    readTime: "2 min",
    image: isdsPodiumImage,
    // The podium and the speaker sit high in the source, so a wide crop taken
    // from the middle keeps the stage floor and loses her.
    imageFocus: "50% 33%",
    // Each picture sits with the passage it is evidence for. podium-wide.webp is
    // the same moment as the photograph above, so it is left out.
    figures: [
      {
        section: "an-international-platform-for-exchange",
        image: isdsModeratorsImage,
        alt: "Dr. Christeen Youssef conferring with a fellow moderator between sessions.",
      },
      {
        section: "translational-research-and-responsible-governance",
        image: isdsRecognitionImage,
        alt: "Speakers and moderators of the session on trending treatments in cell therapy.",
      },
    ],
    content: `In October 2025, Dr. Christeen Youssef gave an international scientific lecture and hosted a specialised conference in collaboration with the ISDS, the International Society for Dermatologic and Aesthetic Surgery, at the Hilton Yas Island in Abu Dhabi. The subject was the latest work in stem cell therapy and regenerative dermatology.

## Stem cells and tissue engineering in clinical practice

Dr. Christeen gave a full account of the expanding role of stem cells and tissue engineering in clinical practice: in the management of chronic dermatological disease, autoimmune skin disorders, hair loss conditions, diabetic foot ulcers, burns and post-burn scarring.

She set out how regenerative medicine is changing the approach to treatment, by combining cell therapies, biomaterials and new protocols with the aim of improving tissue repair and long-term outcome.

## An international platform for exchange

The conference gave dermatologists, aesthetic surgeons and researchers a platform for exchanging expertise, discussing emerging technology and examining evidence-based approaches in dermatologic and aesthetic treatment. Dr. Christeen took part in the session on trending treatments in cell therapy and its regenerative medicine overview.

Through this collaboration, Everlast Wellness Medical Center strengthened its work as a research-driven institution, committed to international cooperation and to patient-centred regenerative therapy in the UAE and beyond.

## Education, publication and standardised protocols

The event also underlined how much progress in regenerative medicine depends on different disciplines working together. Dr. Christeen underscored the need for continuous medical education, structured research publication and standardised treatment protocols, which safety, efficacy and long-term patient benefit all rest on.

The meeting reinforced Abu Dhabi’s growing role as a regional hub for dermatological research and stem cell work, bringing academic and clinical practice together to raise standards of care across the region.

## Translational research and responsible governance

The conference further emphasised the importance of building lasting international research networks, and of partnership between academic institutions, clinical centres and industry. Dr. Christeen highlighted the need for translational research, the work of turning laboratory discovery into therapy that can be used in the clinic.

She also stressed the role of ethical governance, regulatory alignment and quality assurance in advancing stem cell and regenerative treatment responsibly.`,
  },
  {
    id: "blog-2",
    slug: "sabah-al-emarat-revolutionary-scarfree",
    searchTitle: "Tissue bioengineering for burn scars",
    title:
      "Dr. Christeen on “Sabah Al Emarat”: tissue bioengineering for burn scars",
    excerpt:
      "Dr. Christeen Youssef, founder of Everlast Wellness Medical Center, spoke on the television programme “Sabah Al Emarat” about using tissue bioengineering to treat burn scars.",
    date: "01/06/2025",
    category: "MEDIA",
    readTime: "4 min",
    image: sabahAlEmaratImage,
    content: `Dr. Christeen, founder of Everlast Wellness Medical Center, spoke on the television programme “Sabah Al Emarat” about treating burn scars with tissue bioengineering. This article sets out what the method is, what it aims to do, and the questions patients ask about it.

## Understanding tissue bioengineering for burn scars

Tissue bioengineering is a branch of regenerative medicine. It works with the body’s own ability to repair skin, by combining biological materials with components taken from the patient’s body. It aims to:

- Support the skin’s own healing.
- Help recovery happen faster and more completely.
- Reduce pain, which can also ease the distress that scars cause.

The same approach is being studied for diabetic foot ulcers.

## How does tissue bioengineering work?

Imagine your skin as a house that needs repair. Tissue bioengineering sets out to rebuild it with the original “bricks” (skin cells) and “building supplies” (growth factors) from your own body.

- Growth factors regulate how skin cells grow, which is meant to limit abnormal scar formation.
- Controlled lasers and biological scaffolds guide the regeneration of the skin.
- The method works on the layers of the skin, including collagen, nerves and blood vessels.
- The aim is flexible, natural-looking skin that does not restrict movement.

## Possible clinical advantages

Compared with more invasive treatment, the method may offer:

- Lower risk of infection: The procedure is less invasive.
- Better mobility: It can be used for scars near joints or on the face.
- Shorter treatment: Healing and recovery may take less time.
- Psychological well-being: A visible improvement can lift a patient’s spirits.
- Lower cost: It may mean less time in hospital and less extensive care.

## Psychological and social effects

Burn survivors often struggle with trauma, isolation and low self-esteem, so their care has to consider the emotional wounds along with the physical scars.

Consider the story of “Yousef” (not his real name), who suffered severe chest scars and profound psychological distress. Over his treatment sessions he found hope again, and a wish to help others facing similar struggles.

## Economic considerations

Compared with traditional methods, tissue bioengineering may cost less overall, through:

- Shorter hospital stays.
- Fewer operations.
- An earlier return to work.
- Less strain on healthcare resources.

## Practical advice

- Early treatment tends to give better results. Older scars may also benefit.
- The method is minimally invasive. Ask about its risks as well as its benefits.
- Look for a specialist who has experience of regenerative therapies.
- Follow the treatment plan closely.
- How much a scar improves differs from person to person.

## Frequently asked questions

### How is tissue bioengineering different from traditional scar treatment?

It uses the patient’s own cells and growth factors to help the skin regenerate, with the aim of avoiding surgery and skin grafts.

### Can tissue bioengineering improve old burn scars?

It may. The treatment works by softening and regenerating layers of the skin, and older scars can respond, although an early start tends to give better results.

### Which types of burn is it used for?

Thermal, chemical and radiation burns. The aim is to improve both how the skin looks and how it moves.

### When is the best time to begin treatment after a burn?

As early as possible. Treatment may still help older scars.

### Can tissue bioengineering restore movement affected by burn scars?

It may improve flexibility and joint movement, by reducing the tightness that comes from the scar.

### What are the psychological benefits of this treatment?

Patients may feel more at ease with themselves and with other people as a scar improves.

### How does this treatment affect healthcare costs?

It may lower them, for patients and for the healthcare system, where it reduces the need for surgery, hospital stays and extensive care.

### Is more than one treatment session needed?

Often. Treatment is planned around each patient, and can involve several sessions over a period of weeks or months.`,
  },
  {
    id: "blog-3",
    slug: "svf-diabetic-foot-treatment",
    searchTitle: "Stromal vascular fraction for diabetic foot",
    title:
      "The role of stromal vascular fraction (SVF) in the treatment of diabetic foot: a promising therapeutic approach",
    excerpt:
      "From Dr. Christeen Youssef’s talk at the 16th Abu Dhabi Wound Care Conference in 2025: what stromal vascular fraction is, how it is given, and what a study of 63 patients with diabetic foot ulcers reported.",
    date: "15/03/2025",
    category: "CONFERENCE",
    readTime: "5 min",
    image: diabeticFootImage,
    // From the paper in `studies` below. Not everyone treated was seen again, so
    // each result says how many it is out of.
    stats: [
      { value: "63", label: "patients treated, with ulcers that had not healed" },
      { value: "51", label: "of the 59 seen at six months had full wound closure" },
      { value: "50", label: "of the 54 seen at one year were fully healed" },
    ],
    content: `Based on Dr. Christeen’s talk at the 16th Abu Dhabi Wound Care Conference (ADWCC) 2025, organised by the IWCG.

## Why diabetic foot ulcers deserve serious attention

Diabetic foot ulcers are among the most serious complications for people with diabetes. These wounds are slow to heal because of poor blood flow and nerve damage, which makes them prone to infection, long hospital stays and, in severe cases, amputation. Traditional treatments such as dressings, antibiotics and debridement often do not heal these ulcers quickly or completely, especially in chronic cases.

## What is SVF (stromal vascular fraction)?

Stromal vascular fraction (SVF) is a mixture of regenerative cells taken from a patient’s own fat tissue. SVF contains:

- Mesenchymal stem cells (MSCs) that can become different cell types
- Growth factors that stimulate tissue repair
- Cytokines that regulate immune response
- Other cells that support healing

The fat is collected in a minimally invasive procedure, and the SVF is usually injected around the wound to support healing.

## How SVF may help diabetic foot ulcers heal

SVF is thought to support wound healing in several ways:

- **New blood vessels:** SVF stimulates angiogenesis, the formation of new blood vessels, to improve circulation to the wound.
- **Less inflammation:** SVF contains immune cells that help to calm chronic inflammation.
- **Tissue regeneration:** SVF activates skin cells and supports collagen production, which a wound needs in order to close.
- **Oxygen and nutrients:** Better blood flow brings more of both to the wound.

## Clinical evidence: what the research says

A phase I trial published in 2021 treated 63 patients with chronic diabetic foot ulcers, all of them candidates for amputation: [Carstens and colleagues, Stem Cells Translational Medicine](https://doi.org/10.1002/sctm.20-0497). The fat was collected by liposuction under local anaesthetic. It reported that:

- At six months, 51 of the 59 patients seen had full wound closure, and the other 8 had at least 75% closure.
- At one year, 50 of the 54 patients seen were fully healed, and the other 4 had at least 85% healing.
- No serious adverse events related to the treatment were reported.
- Doppler ultrasound, done in some of the patients, showed changes in keeping with better blood flow.
- Nearly all of the ulcers over 10 cm² had closed by 85% or more at six months.

The trial had no comparison group, so it cannot show how SVF compares with other treatment. Its authors say that larger, randomised trials are needed.

## Why SVF is of interest

- **Minimally invasive:** It uses cells from the patient’s own fat, collected in a small procedure, and no artificial implant.
- **One visit:** SVF can be collected and injected in a single outpatient visit.
- **Few requirements:** It can be done where resources are limited, and does not require a hospital stay.
- **Aimed at the cause:** It is intended to improve circulation and regeneration as well as relieve symptoms.

## Key takeaways for patients and caregivers

- SVF therapy is being studied for chronic, non-healing diabetic foot ulcers.
- In one early trial, most of the patients who were followed up had healed at six months.
- That trial had no comparison group, and larger studies are still needed.
- A medical consultation is needed to find out whether it is suitable.

## Frequently asked questions

### What is SVF, and how is it collected?

SVF is a blend of healing cells taken from a small amount of the patient’s fat. The fat is processed, and the SVF is injected around the wound to support healing.

### Is SVF therapy safe?

The trial described above reported no serious adverse events related to the treatment. It was a small trial, so it cannot rule out rarer ones.

### How does SVF compare with traditional treatments?

This is not settled. The trial above treated chronic ulcers that had not healed, and most of those followed up closed, but SVF was not compared with another treatment.

### Who is a candidate for SVF therapy?

Patients with chronic or non-healing diabetic foot ulcers, especially those at risk of amputation, may benefit. Medical consultation is needed to confirm suitability.

### How is SVF given for diabetic foot ulcers?

SVF is injected around the wound and sometimes along the arteries of the foot, to support healing and improve blood flow.

### What are the risks and side effects of SVF therapy?

Discomfort or swelling may occur at the injection site, and infection is possible. Collecting the fat is a procedure in itself, so ask about its risks as well.

### Can SVF therapy prevent amputation in diabetic foot patients?

It may lower the risk by helping a wound to heal, but nobody can promise it. Every patient in the trial above was a candidate for amputation. Most of those followed up healed, and three had early amputations.

## Where the research goes next

SVF therapy is a minimally invasive approach to diabetic foot ulcers that have been hard to heal. If larger trials confirm the early results, it may become part of standard treatment.`,
  },
  {
    id: "blog-4",
    slug: "international-conference-journals",
    title: "International conference journals",
    excerpt:
      "Dr. Christeen Youssef’s part in the international healthcare community, as a peer adviser, consultant and educator on safe practice in aesthetic dermatology.",
    date: "09/01/2024",
    category: "CONFERENCE",
    readTime: "1 min",
    image: internationalConferenceImage,
    content: `Dr. Christeen Youssef is an active member of the international healthcare community, as a peer adviser, consultant and healthcare educator. She works to raise standards in aesthetic dermatology through safe, clinically proven practice.`,
  },
  {
    id: "blog-5",
    slug: "success-story-client-everlast",
    title: "A success story: a client of Everlast Wellness Medical Center",
    excerpt:
      "A video that tells the story of a client of Everlast Wellness Medical Center.",
    date: "01/06/2025",
    category: "TESTIMONIAL",
    readTime: "1 min",
    image: successStoryImage,
    content: `This video tells the story of a client of Everlast Wellness Medical Center. [Watch it on YouTube](https://www.youtube.com/watch?v=BAC-q8VhDQY)`,
  },
  {
    id: "blog-6",
    slug: "botulinum-neurotoxin-consensus",
    title: "Middle East consensus on botulinum neurotoxin",
    excerpt:
      "A published consensus statement on the use of botulinum neurotoxin in the Middle East, with Dr. Christeen Youssef among its authors. The abstract, its references and links to the paper.",
    date: "01/06/2025",
    category: "RESEARCH",
    readTime: "2 min",
    image: botulinumResearchImage,
    content: `Dr. Christeen Youssef is one of the thirteen authors of this consensus statement, published in October 2023 in Clinical, Cosmetic and Investigational Dermatology. [Read the full paper](https://doi.org/10.2147/CCID.S420921) or [see its PubMed record](https://pubmed.ncbi.nlm.nih.gov/37869533/).

Ali S, Al Bukhari F, Al Nuaimi K, Elenany H, Fakih-Gomez N, Ghannam S, Haidar R, Isse N, Labib N, Mosahebi A, Ravichandran S, Turkmani MG, Youssef C. Consensus statement on the use of botulinum neurotoxin in the Middle East. Clin Cosmet Investig Dermatol. 2023;16:2899–2909.

## Consensus statement on the use of botulinum neurotoxin in the Middle East

### Abstract

Background: Aesthetic minimally invasive procedures have become very popular and culturally acceptable among Middle Eastern populations. Botulinum neurotoxin type A (BoNTA) is a valuable treatment modality for many cosmetic as well as therapeutic indications. The presence of BoNTA in our toolkit has revolutionized the field of aesthetic medicine to the point where it is now one of the most commonly performed cosmetic procedures worldwide. This consensus considers popular on- and off-label BoNTA indications in the Middle East.

Methods: A multinational group of ten key opinion leaders, experts in facial plastic surgery and dermatology, convened the Middle East Aesthetics Consensus Group and reviewed the aesthetic applications of BoNTA. Recommendations and position statements were drafted based on the integration of the panel’s clinical experience with published data, targeted to the practices implemented in the Middle Eastern and the global population.

Results: Guidance statements are presented covering Middle Eastern facial characteristics and beauty ideals, BoNTA characteristics, pre-operative counselling, treatment indications and anatomical considerations, off-label and special uses including high-dose recommendations, and post-treatment advice. Throughout, an evidence-based approach to selection of products and injection techniques is provided, supplemented by the experts’ advice on injections dosages and placement.

Conclusion: This consensus reflects the knowledge and expertise of physicians practicing in the Middle East. The panel acknowledged the use of on-label indications and variability in the toxin formulations and immunogenicity and agreed upon a wide use of “off-label” indications.

Keywords: Middle East; aesthetic use; botulinum neurotoxin type A; consensus.

## References

- International Society of Aesthetic Plastic Surgery (ISAPS). ISAPS international survey on aesthetic/cosmetic procedures performed in 2019.
- The middle east population; 2022.
- Kashmar M, Alsufyani MA, Ghalamkarpour F, et al. Consensus opinions on facial beauty and implications for aesthetic treatment in Middle Eastern women. Plast Reconstr Surg Glob Open. 2019;7(4):e2220.
- Yutskovskaya Y, Gubanova E, Khrustaleva I, et al. IncobotulinumtoxinA in aesthetics: Russian multidisciplinary expert consensus recommendations. Clin Cosmet Investig Dermatol. 2015;8:297–306.
- Sundaram H, Huang PH, Hsu NJ, et al. Aesthetic applications of botulinum toxin A in Asians: an international, multidisciplinary, pan-asian consensus. Plast Reconstr Surg Glob Open. 2016;4(12):e872.
- Sundaram H, Signorini M, Liew S, et al. Global aesthetics consensus: botulinum toxin type a–evidence-based review, emerging concepts, and consensus recommendations for aesthetic use. Plast Reconstr Surg. 2016;137(3):518e–529e.
- Farkas LG, Katic MJ, Forrest CR, et al. International anthropometric study of facial morphology in various ethnic groups/races. J Craniofac Surg. 2005;16(4):615–646.
- Al-Sebaei MO. The validity of three neo-classical facial canons in young adults originating from the Arabian Peninsula. Head Face Med. 2015;11(1):4.
- El Minawi H, El Saloussy Y, Sabry M, Wahdan W, El Sharkawy O. Facial anthropometry and analysis in Egyptian women. Plast Reconstr Surg Glob Open. 2022;10(5):e4333.
- Samizadeh S, De Boulle K. Botulinum neurotoxin formulations: overcoming the confusion. Clin Cosmet Investig Dermatol. 2018;11:273–287.
- Kerscher M, Roll S, Becker A, Wigger-Alberti W. Comparison of the spread of three botulinum toxin type A preparations. Arch Dermatol Res. 2012;304(2):155–161.
- Grein S, Mander GJ, Fink K. Stability of botulinum neurotoxin type A, devoid of complexing proteins. Botulinum J. 2011;2(1):49–58.
- Carr WW, Jain N, Sublett JW. Immunogenicity of botulinum toxin formulations: potential therapeutic implications. Adv Ther. 2021;38(10):5046–5064.
- Fathallah AM, Bankert RB, Balu-Iyer SV. Immunogenicity of subcutaneously administered therapeutic proteins–a mechanistic perspective. AAPS J. 2013;15(4):897–900.
- Bellows S, Jankovic J. Immunogenicity associated with botulinum toxin treatment. Toxins. 2019;11(9):491.
- Kerscher M, Wanitphakdeedecha R, Trindade de Almeida A, Maas C, Frevert J. IncobotulinumtoxinA: a highly purified and precisely manufactured botulinum neurotoxin type A. J Drugs Dermatol. 2019;18(1):52–57.
- Carey WD. Incorrect reconstitution of incobotulinumtoxinA leads to loss of neurotoxin. J Drugs Dermatol. 2014;13(6):735–738.
- Niamtu J. Neurotoxin waste from drawing product through the vial stopper. J Clin Aesthet Dermatol. 2014;7(6):33–37.
- Thomas JP, Siupsinskiene N. Frozen versus fresh reconstituted botox for laryngeal dystonia. Otolaryngol Head Neck Surg. 2006;135(2):204–208.
- Soares DJ, Dejoseph LM, Zuliani GF, Liebertz DJ, Patel VS. Impact of postreconstitution room temperature storage on the efficacy of incobotulinumtoxinA treatment. Dermatol Surg. 2015;41(6):712–717.
- Wright G, Lax A, Mehta SB. A review of the longevity of effect of botulinum toxin in wrinkle treatments. Br Dent J. 2018;224(4):255–260.
- Frevert J. Pharmaceutical, biological, and clinical properties of botulinum neurotoxin type A products. Drugs R D. 2015;15(1):1–9.
- Carruthers A, Carruthers J, Cohen JL. Dilution volume of botulinum toxin type A for the treatment of glabellar rhytides: does it matter? Dermatol Surg. 2007;33(1):S97–S104.
- Trindade De Almeida AR, Secco LC, Carruthers A. Higher dilution associated with higher diffusion and less efficacy. Dermatol Surg. 2011;37(H):1553–1565.
- Cohen JL, Ozog DM, Editors. Botulinum Toxins: Cosmetic and Clinical Applications. First ed. John Wiley & Sons Ltd; 2017.
- Kaidbey KH, Agin PP, Sayre RM, Kligman AM. Photoprotection by melanin, a comparison of black and Caucasian skin. J Am Acad Dermatol. 1979;1(3):249–260.
- Yi KH, Lee JH, Hu HW, Kim HJ. Anatomical proposal for botulinum neurotoxin injection for glabellar frown lines. Toxins. 2022;14(4):268.
- Amiri L, Galadari H, Al Mugaddam F, Souid AK, Stip E, Javaid SF. Perception of cosmetic procedures among Middle Eastern Youth. J Clin Aesthet Dermatol. 2021;14(12):E74–E83.
- Yi KY, Lee JH, Lee K, Hu HW, Lee HJ, Kim HJ. Novel anatomical proposal for botulinum neurotoxin injection targeting the platysma muscle. Toxins. 2022;14(12):868.
- Phan K, Younessi S, Dubin D, Lin MJ, Khorasani H. Emerging off-label esthetic uses of botulinum toxin in dermatology. Dermatol Ther. 2022;35(1):e15205.
- Yi KH, Lee JH, Hu HW, et al. Novel anatomical guidelines for botulinum neurotoxin injection for wrinkles in the nose region. Toxins. 2022;14(5):342.
- Yi KH, Lee JH, Hu HW, Kim HJ. Novel anatomical guidelines on botulinum neurotoxin injection in the mentalis muscle: a review. Anat Cell Biol. 2023;56(3):293–298.
- Yi KH, Lee JH, Hu HW, et al. Novel anatomical proposal for botulinum neurotoxin injection targeting depressor anguli oris for treating drooping mouth corner. Anat Cell Biol. 2023;56(2):161–165.
- Kaufman-Janette J, Cox SE, Dayan S, Joseph J. Botulinum toxin type a for glabellar frown lines: what impact of higher doses on outcomes? Toxins. 2021;13(7):494.
- Dayan S, Joseph J, Moradi A, et al. Subject satisfaction and psychological well-being with escalating abobotulinumtoxinA injection dose for the treatment of moderate to severe glabellar lines. J Cosmet Dermatol. 2022;21(6):2407–2416.
- Fabi SG, Carruthers J, Joseph J, et al. High-dose neuromodulators: a roundtable on making sense of the data in real-world clinical practice. Aesthet Surg J Open Forum. 2021;3(4):ojab036.`,
  },
  {
    id: "blog-7",
    slug: "advance-thread-lifting-techniques",
    searchTitle: "Advanced thread lifting techniques",
    title: "Dr. Christeen Youssef: advanced thread lifting techniques",
    excerpt:
      "Thread lifting at conference, and Dr. Christeen Youssef’s work towards safe, clinically proven practice in aesthetic dermatology.",
    date: "01/06/2025",
    category: "CONFERENCE",
    readTime: "1 min",
    image: advanceThreadImage,
    content: `Dr. Christeen Youssef is an active member of the international healthcare community, as a peer adviser, consultant and healthcare educator. She works to raise standards in aesthetic dermatology through safe, clinically proven practice.`,
  },
  {
    id: "blog-8",
    slug: "hands-on-laser-ebd-teaching-courses",
    searchTitle: "Laser and EBD teaching courses",
    title: "Hands-on laser and EBD teaching courses: what the sessions cover",
    excerpt:
      "What the hands-on courses in lasers and energy-based devices (EBD) cover: how light acts on tissue, laser safety, hair removal, vascular and pigmented lesions, and skin rejuvenation.",
    date: "08/01/2024",
    category: "WORKSHOP",
    readTime: "3 min",
    image: ebdTeachingImage,
    figures: [
      {
        section: "laser-tissue-interaction",
        image: ebdTeachingImage2,
        alt: "Two participants outside the lecture hall.",
      },
      {
        section: "laser-hair-removal",
        image: ebdTeachingImage3,
        alt: "Two participants between sessions.",
      },
    ],
    content: `## Introduction

Hands-on teaching courses in lasers and energy-based devices (EBD) introduce participants to laser technology and how it is used. This article goes through the sessions that are typically included. From laser tissue interaction to energy-based devices, each one offers practical skills that educators can take into their own teaching.

## Laser tissue interaction

Understanding the principles of laser tissue interaction is essential for using laser technology effectively. In this session, participants learn how lasers act on different types of tissue. They explore absorption, scattering and thermal effects on different tissue structures. This helps educators to understand the applications and limitations of laser technology in medical, cosmetic and research fields.

## Laser safety

Safety comes first with technology this powerful. In this session, participants are trained in laser safety protocols, with an emphasis on proper handling, maintenance and protective measures. They learn about laser classifications, personal protective equipment (PPE), and the safety guidelines that keep a working environment secure. Educators can then protect themselves and their students when they bring lasers into their teaching.

## Photothermolysis

Photothermolysis is a key concept in laser technology: the selective destruction of specific target tissues using laser energy. This session covers its principles and its applications in dermatological and medical procedures. Participants learn which lasers are used for specific treatments, and what affects treatment parameters such as fluence, pulse duration and spot size.

## Laser hair removal

Laser hair removal is one of the most widely known applications of laser technology in the cosmetic field. In this session, participants learn the science behind it, including how melanin in the hair follicle is targeted for selective destruction. They explore the laser systems and techniques used, and the care needed before and after treatment.

## Vascular lesions, pigmented lesions and rejuvenation

This session covers the treatment of vascular and pigmented lesions, and skin rejuvenation using laser technology. Participants learn about selective photothermolysis and the specific lasers used for these treatments. They look at various types of lesion, such as port-wine stains, haemangiomas, age spots and melasma, and at the benefits and limitations of treating them with lasers.

## Energy-based devices

Alongside lasers, energy-based devices (EBDs) play a significant role in medical and cosmetic treatment. This session introduces different types of EBD, such as radiofrequency, intense pulsed light (IPL) and ultrasound devices. Participants explore the principles of energy-based treatment, including skin tightening, body contouring and non-invasive rejuvenation.

## Conclusion

Hands-on laser and EBD teaching courses give educators knowledge and practical skills, from laser tissue interaction to applications such as hair removal, vascular and pigmented lesions, and rejuvenation. They can use both to bring laser technology and energy-based devices into their own teaching.`,
  },
];

/**
 * The paper behind the figures in a post's `stats`. Figures from a study go up
 * at that size only with a link that lets a reader check them.
 */
export const studies: Record<string, { name: string; href: string }> = {
  "svf-diabetic-foot-treatment": {
    name: "Carstens and colleagues, Stem Cells Translational Medicine, 2021",
    href: "https://doi.org/10.1002/sctm.20-0497",
  },
};

/**
 * Pages that work but that nothing leads to. Two carry the same short biography
 * under titles that promise an article, and the third is a testimonial, which
 * DESIGN.md says not to feature. Take a slug out of here once the clinic has
 * supplied a text for it.
 */
const UNLISTED = [
  "international-conference-journals",
  "advance-thread-lifting-techniques",
  "success-story-client-everlast",
];

/** What the Journal lists, searches and recommends. */
export const journalPosts = blogPosts.filter(
  ({ slug }) => !UNLISTED.includes(slug),
);
