# Evidence and scope

## Identifier structure

The Ministry of Statistics and Programme Implementation's Annual Survey of Industries manual, section 3.3.3, gives the six CIN segments, listing indicators, registration width and ownership table. It describes FLC and FTC as public and private foreign companies incorporated in India. The checker follows that definition of FLC over the conflicting “financial lease” label in the secondary lookup below. Industry classification editions vary across references, so the application displays the five digits without assigning a sector. [Government manual, printed pages 21–22](https://des.delhi.gov.in/sites/default/files/DES/generic_multiple_files/asi_manual_2022-23.pdf#page=23)

The secondary lookup supplies the jurisdiction table, including OR, UR, TG, CT and historical DD and DN, and describes OPC. Jurisdictions are labels carried by the identifier. They do not establish a current address. We did not locate an exhaustive, versioned MCA specification for every issued prefix. Unsupported alphabetic codes receive Review. We do not translate postal, vehicle or ISO abbreviations into CIN codes. [CIN jurisdiction and classification tables](https://ofinlegal.com/tools-calculators/cin-llpin-lookup/)

MCA Form 3 guidance uses AAA-1111 as its example LLPIN. The domestic pattern supported here is three ASCII letters, one ASCII hyphen and four digits. FLLPIN and foreign registration numbers are outside scope. The application does not infer a state, industry, date or ownership class from an LLPIN. [MCA Form 3 guidance, Table 19(a)](https://www.mca.gov.in/content/dam/mca/pdf/Revised-Filing-Steps-and-FAQs-of-Form-3-LLP-20230607.pdf#page=4)

A calendar-year plausibility check rejects leading-zero and future years using the device's current year. This is an application rule. No universal earliest incorporation date or allocation check is asserted. The MCA offers a separate registry lookup. [MCA Find CIN](https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/findCinFinalSingleCom.html)

## Visual research

The FileSure homepage presents Indian corporate information through searchable records and worked company examples. Direct HTML access encountered a browser challenge. The indexed homepage and the accessible official API site's design tokens supplied the research basis. The stylesheet identifies Geist and Geist Mono, lavender tones including #A860B9 and #864D94, and #192839 title text. Registry Desk uses a distinct name, layout and icon with the darker accent for button contrast. Geist is self-hosted, with its OFL in FONT-LICENSE.txt. [FileSure](https://www.filesure.in/) · [FileSure API design tokens](https://api.filesure.in/tokens.css) · [Geist](https://github.com/vercel/geist-font)

The sample batch uses FileSure's published CIN, a Reliance CIN from the FileSure homepage, the MCA example and two deliberately edited LLPIN examples. [FileSure privacy notice](https://www.filesure.in/privacy) · [FileSure homepage](https://www.filesure.in/)