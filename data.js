// @ts-check
/** @typedef {{name:string,area:string,type:'Hospital'|'Clinic', specialty:string,doctor:string,qualifications:string,expertise:string,source:string|null}} Facility */
/** @type {Facility[]} */
const facilities=[
{name:'Manipal Hospital Jayanagar',area:'Jayanagar',type:'Hospital',specialty:'Orthopaedics',doctor:'Dr. Akshay Dhanda',qualifications:'MBBS, MS (Orthopaedics), DNB (Orthopaedics), MNAMS',expertise:'Orthopaedics, sports medicine and rehabilitation',source:'https://www.manipalhospitals.com/jayanagar/doctors/dr-akshay-dhanda-orthopaedician-sports-medicine-specialist/'},
{name:'Manipal Hospital Malleshwaram',area:'Malleshwaram',type:'Hospital',specialty:'Paediatrics',doctor:'Dr. Naresh Pagadla',qualifications:'Diploma in Child Health (DCH)',expertise:'Paediatrics',source:'https://www.manipalhospitals.com/malleshwaram/doctors/dr-naresh-pagadla-consultant-paediatrics/'},
{name:'Sample neighbourhood clinic',area:'Indiranagar',type:'Clinic',specialty:'General medicine',doctor:'Sample clinician',qualifications:'Illustrative MBBS',expertise:'General consultations (fictional example)',source:null}
];
const centres={Jayanagar:[12.93,77.58],Malleshwaram:[13,77.57],Indiranagar:[12.98,77.64]};
