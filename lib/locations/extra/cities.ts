/** Facts used to write the specialist city pages. Kept general and factual. */
export type ExtraCityFacts = {
  slug: string;
  /** Name used in copy, e.g. "Bengaluru". */
  display: string;
  /** Areas for meta descriptions. */
  areasShort: string;
  /** Longer areas sentence used on the page. */
  areasLine: string;
};

export const EXTRA_CITY_FACTS: ExtraCityFacts[] = [
  {
    slug: "mumbai",
    display: "Mumbai",
    areasShort: "Bandra, Lower Parel, Andheri, Powai and South Mumbai",
    areasLine: "We work across Colaba and Fort, Lower Parel and Worli, Bandra and Khar, Andheri and Marol, Powai and the eastern suburbs.",
  },
  {
    slug: "pune",
    display: "Pune",
    areasShort: "Baner, Hinjawadi, Kharadi, Koregaon Park and Kothrud",
    areasLine: "We work across Hinjawadi and Baner, Kharadi and Viman Nagar, Koregaon Park, Kothrud and Hadapsar, and Camp.",
  },
  {
    slug: "bangalore",
    display: "Bengaluru",
    areasShort: "Koramangala, Indiranagar, HSR Layout, Whitefield and Electronic City",
    areasLine: "We work across Koramangala and Indiranagar, HSR Layout, Whitefield and Marathahalli, Electronic City, Jayanagar and MG Road.",
  },
  {
    slug: "delhi",
    display: "Delhi NCR",
    areasShort: "Connaught Place, Hauz Khas, Okhla, Gurugram and Noida",
    areasLine: "We work across central Delhi, Hauz Khas, Saket and Greater Kailash, Karol Bagh, Rohini and Dwarka, Okhla and Nehru Place, and across the NCR in Gurugram and Noida.",
  },
  {
    slug: "hyderabad",
    display: "Hyderabad",
    areasShort: "Hitech City, Gachibowli, Madhapur, Banjara Hills and Secunderabad",
    areasLine: "We work across Hitech City, Gachibowli and Kondapur, the Financial District, Madhapur, Banjara Hills and Jubilee Hills, and Secunderabad.",
  },
  {
    slug: "chennai",
    display: "Chennai",
    areasShort: "T. Nagar, Anna Nagar, Velachery, OMR and Porur",
    areasLine: "We work across T. Nagar and Nungambakkam, Adyar and Anna Nagar, Velachery, OMR and Porur, and the ECR coastal stretch.",
  },
  {
    slug: "kolkata",
    display: "Kolkata",
    areasShort: "Park Street, Ballygunge, Salt Lake, New Town and Howrah",
    areasLine: "We work across Park Street and Camac Street, Ballygunge, Salt Lake, New Town and Rajarhat, and Howrah.",
  },
  {
    slug: "ahmedabad",
    display: "Ahmedabad",
    areasShort: "SG Highway, Prahlad Nagar, Satellite, CG Road and GIFT City",
    areasLine: "We work across SG Highway and Prahlad Nagar, Satellite, Navrangpura and CG Road, Maninagar, and the GIFT City growth corridor.",
  },
  {
    slug: "goa",
    display: "Goa",
    areasShort: "Panaji, North Goa, Mapusa, Margao and Vasco",
    areasLine: "We work across Panaji, the North Goa coastal belt, Mapusa, Margao and South Goa, and Vasco.",
  },
];

export const EXTRA_CITY_SLUGS = EXTRA_CITY_FACTS.map((c) => c.slug);
