/**
 * ResourceX B2B Industrial Waste & Secondary Material Marketplace
 * Buyer Terms & Conditions
 * Version: v2.4-2026
 * Effective Date: January 15, 2026
 * Jurisdiction: India (IT Act 2000 & Hazardous Waste Management Rules)
 */

export const TERMS_METADATA = {
  version: 'v2.4-2026',
  effectiveDate: 'January 15, 2026',
  lastUpdated: 'October 18, 2026',
  title: 'ResourceX Industrial Waste & Secondary Material Buyer Terms & Conditions',
  jurisdiction: 'Gujarat, India (Pursuant to Indian Contract Act 1872 & IT Act 2000)',
  governingLaw: 'Laws of the Republic of India',
  platformOperator: 'ResourceX Technologies Private Limited'
};

export const TERMS_SECTIONS = [
  {
    id: 'responsibilities',
    number: '1',
    title: 'Buyer & Seller Responsibilities',
    summary: 'Enterprise eligibility, GSTIN verification, pollution board authorizations (CTO/CPCB/SPCB), and seller legal title.',
    content: `1.1. Buyer Eligibility & Commercial Capacity: The Buyer represents and warrants that it is an established commercial entity (proprietorship, partnership, LLP, private limited or public company) possessing an active Goods and Services Tax Identification Number (GSTIN) and Permanent Account Number (PAN). Only authorized corporate representatives may execute purchases on ResourceX.
1.2. Statutory Environmental Authorizations: Where the purchased materials consist of regulated industrial streams (such as hazardous chemical residue, plastic scrap, electronic scrap, battery lead, rubber crumb, or foundry slag), the Buyer explicitly warrants that it holds valid and subsisting Consent to Operate (CTO) and recycler/co-processor authorization from the relevant State Pollution Control Board (SPCB) or Central Pollution Control Board (CPCB).
1.3. Seller Title & Authority: The Seller warrants that it is the lawful owner of the listed lot, that the materials are free from all liens, attachments, hypothecations, or judicial disputes, and that it holds necessary dispatch clearance under factory and pollution laws.`
  },
  {
    id: 'descriptions-quality',
    number: '2',
    title: 'Accuracy of Descriptions, Quality, Quantity & Photos',
    summary: 'Representative lots, industrial tolerance standards (+/- 3-5%), assay reports, and as-inspected baseline.',
    content: `2.1. Representative Information: Material titles, categories, technical descriptions, purity indicators, moisture percentages, packaging formats, and uploaded photographs are provided by the Seller as a representative depiction of the lot.
2.2. Standard Industrial Tolerances: The Buyer acknowledges that recyclable scrap, secondary alloys, plastic regrinds, and chemical residues inherently possess physical and chemical variance. Unless contractually defined as "zero tolerance" in writing, standard industrial weight variances (+/- 3% to 5%) shall not constitute non-conformity.
2.3. Pre-Purchase Inquiries: Buyers are encouraged to utilize ResourceX messaging and inquiry channels to request assay certificates or schedule physical lot inspections prior to placing an order.`
  },
  {
    id: 'pricing-taxes-charges',
    number: '3',
    title: 'Pricing, Payment Methods, Applicable Taxes & Charges',
    summary: 'INR currency, mandatory Escrow Lock, GST tax invoices, HSN classification, and zero hidden platform charges.',
    content: `3.1. Currency & Asking Prices: All listing prices and order values are denominated in Indian Rupees (INR) and calculated on the specified unit of measurement (kg, Metric Ton, Liter, Barrel, Piece, Meter).
3.2. Mandatory Escrow Lock: For maximum enterprise security, 100% of the lot purchase amount must be deposited and locked in the ResourceX Escrow Protection account prior to dispatch. Funds are held safely in escrow until the Buyer verifies weight and physical arrival.
3.3. GST Compliance: Applicable Goods and Services Tax (GST) is charged according to the statutory HSN/SAC code of the waste stream. The Seller must issue a compliant GST Tax Invoice and generate an electronic E-Way Bill matching the shipment.
3.4. Escrow Administration: ResourceX platform escrow infrastructure is provided with zero hidden charges; transparent fees (if any) are explicitly itemized prior to confirmation.`
  },
  {
    id: 'confirmation-cancellation',
    number: '4',
    title: 'Order Confirmation & Cancellation Policy',
    summary: 'Firm purchase contracts, pre-dispatch cancellation rights, and restrictions on arbitrary post-dispatch cancellations.',
    content: `4.1. Firm Binding Contract: Submission of an order accompanied by escrow deposit constitutes an irrevocable purchase agreement between Buyer and Seller for the agreed batch quantity.
4.2. Pre-Dispatch Cancellation: The Buyer may cancel the order without penalty if the Seller fails to initiate loading or dispatch within the agreed dispatch SLA (default 5 business days from order placement). In such cases, 100% of escrow funds are refunded to the Buyer within 48 hours.
4.3. Post-Dispatch Restrictions: Once vehicles are loaded, weighbridge slips recorded, and an active E-Way bill generated, orders cannot be unilaterally cancelled by the Buyer, except upon documented catastrophic transit damage or severe fraud.`
  },
  {
    id: 'logistics-freight',
    number: '5',
    title: 'Pickup, Transportation, Delivery & Associated Costs',
    summary: 'Incoterms (Ex-Works vs Delivered), hazardous transit compliance (Motor Vehicles Act), and demurrage guidelines.',
    content: `5.1. Agreed Logistics Terms: The allocation of freight, transit transit insurance, and toll expenses is governed by the listing terms (Ex-Works / Facility Pickup vs. FOR Destination / Delivered).
5.2. Hazardous Transit Regulations: Transporters hired for moving hazardous, liquid, or combustible scrap must carry valid Emergency Information Panels (EIP), TREM cards, driver hazmat endorsements, and certified vehicle containment.
5.3. Unloading & Demurrage: The Buyer must provide safe vehicular ingress, egress, and certified unloading equipment. Unloading must be completed within 6 hours of truck arrival; detention beyond 6 hours is billed at standard commercial transport rates.`
  },
  {
    id: 'inspection-verification',
    number: '6',
    title: 'Inspection of Materials Before Final Acceptance',
    summary: '48-hour physical destination inspection window, weighbridge verification slips, and discrepancy reporting.',
    content: `6.1. 48-Hour Inspection Window: The Buyer is granted an inspection period of forty-eight (48) hours from the recorded timestamp of delivery at its designated unloading site.
6.2. Weight Verification: Both parties agree that Gross Weight minus Tare Weight recorded on a certified electronic weighbridge shall serve as the official delivery weight. Weighbridge slips must be retained.
6.3. Discrepancy Notification: If the delivered material exhibits gross non-conformity (e.g. iron slag delivered instead of pure copper wire scrap, or moisture content exceeding agreed limits by >10%), the Buyer must log a formal dispute through ResourceX before the 48-hour window expires.`
  },
  {
    id: 'returns-refunds-disputes',
    number: '7',
    title: 'Returns, Refunds, Disputes & Complaint Resolution',
    summary: 'Immediate escrow freeze on dispute, evidence submission, tripartite arbitration, and prompt refund processing.',
    content: `7.1. Automatic Escrow Freeze: Registering a dispute in the portal immediately pauses the release of escrow funds to the Seller until resolution.
7.2. Evidentiary Standards: The Buyer must upload geotagged, timestamped photographs, weighbridge receipts, and an accredited third-party laboratory test report where chemical composition is disputed.
7.3. Resolution Mechanisms: Disputes are resolved via: (a) Negotiated Price Adjustment / Partial Credit Note; (b) Seller-funded return transit and 100% Escrow Refund to Buyer; or (c) Joint inspection by a certified surveyor.
7.4. Finality: ResourceX platform escrow determinations made under verified documentation are binding on escrow disbursements.`
  },
  {
    id: 'environmental-compliance',
    number: '8',
    title: 'Safe Handling, Environmental Compliance & Waste Laws',
    summary: 'Environment (Protection) Act 1986, Waste Management Rules, manifest execution (Form 10), and Buyer duty of care.',
    content: `8.1. Statutory Adherence: Both Buyer and Seller must strictly comply with the Environment (Protection) Act, 1986; Hazardous and Other Wastes (Management & Transboundary Movement) Rules, 2016; Plastic Waste Management Rules, 2016; and E-Waste (Management) Rules, 2022.
8.2. Manifest Protocol: Where required for restricted residues, the six-copy waste manifest (Form 10 / Form 6) must be executed, endorsed, and submitted to SPCB/PCC by the parties.
8.3. Post-Delivery Indemnity: The Buyer assumes complete environmental duty of care and indemnifies ResourceX and the Seller against any environmental contamination, hazardous spills, improper landfilling, or pollution board penalties arising after delivery.`
  },
  {
    id: 'prohibited-materials',
    number: '9',
    title: 'Prohibited & Restricted Materials and Transactions',
    summary: 'Strict ban on radioactive, nuclear, biohazard, explosive munitions, and off-platform tax circumvention schemes.',
    content: `9.1. Absolute Prohibitions: The platform strictly prohibits transactions involving: (a) Radioactive, nuclear, or medical biohazardous items; (b) Unexploded military shells, ammunition, or ordnance scrap; (c) Illicit chemicals or prohibited narcotics; (d) Ozone-depleting halons/CFCs.
9.2. Integrity & Anti-Circumvention: Parties shall not collude to bypass platform escrow, execute off-platform cash transactions, or generate bogus GST invoices. Violations result in immediate account suspension and referral to tax enforcement.`
  },
  {
    id: 'privacy-data',
    number: '10',
    title: 'Privacy & Use of Buyer Information',
    summary: 'Confidentiality of corporate data, GSTIN validation, transactional security, and statutory disclosure limits.',
    content: `10.1. Permitted Use: ResourceX collects and processes corporate registration details, GSTIN, authorized signatory contacts, and delivery locations exclusively to verify identity, process tax invoices, and administer escrow.
10.2. Commercial Non-Disclosure: ResourceX will never sell proprietary material recipes, operational capacities, or transactional data to third-party commercial marketing agencies.
10.3. Statutory Disclosures: Records may be disclosed to government bodies (GST Intelligence, CPCB, SPCB, police authorities) when demanded under valid legal summons or statutory warrant.`
  },
  {
    id: 'platform-limitations',
    number: '11',
    title: 'Platform Limitations & Limitation of Liability',
    summary: 'Electronic intermediary status (IT Act 2000 Section 79), disclaimer of warranties, and limitation of financial liability.',
    content: `11.1. Intermediary Status: ResourceX operates as an electronic intermediary and B2B marketplace platform under Section 79 of the Information Technology Act, 2000. ResourceX facilitates matchmaking, verified escrow, and audit trails but does not manufacture, refine, or own the physical materials.
11.2. Limitation of Financial Liability: To the maximum extent permitted by applicable law, ResourceX and its officers shall not be liable for incidental, indirect, or consequential damages, loss of manufacturing profits, or plant downtime. ResourceX aggregate financial liability is strictly capped at the platform fee earned on the specific transaction.`
  },
  {
    id: 'grievance-contact',
    number: '12',
    title: 'Contact Details & Grievance Redressal Mechanism',
    summary: 'Designated Grievance Officer, Surat headquarters address, toll-free helpline, and 24h complaint SLA.',
    content: `12.1. Grievance Officer Contact: In accordance with Rule 3 of the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021:
  • Name: Grievance Redressal Officer, ResourceX Compliance Bureau
  • Postal Address: Plot 412, GIDC Industrial Estate, Sachin, Surat, Gujarat 394230, India
  • Email: compliance@resourcex.freedev.app / grievance@resourcex.freedev.app
  • Phone: +91 (0261) 298-7650 | Toll-Free: 1800-891-WSTX (Mon-Sat, 9:00 AM - 6:00 PM IST)
12.2. Service Level Agreement: Grievance notices and terms disputes are formally acknowledged within 24 business hours and investigated to resolution within 7 working days.`
  }
];
