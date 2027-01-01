/* Is a boat quote request really someone selling to us? Points add up from separate signs, so one unlucky word
   ("found you on your website", an owner who runs a marketing firm) never turns a boat owner away. */

const any = (...parts) => new RegExp(parts.map((p) => p.source).join('|'), 'gi');

// What they sell.
const GOODS = any(
  /\bseo\b|\bbacklinks?\b|\bguest posts?\b|\blink building\b|\bppc\b|\bgoogle ads\b|\badvertis(?:ing|e with)\b|\bpublicidad\b|\bad campaigns?\b|\bmagazine\b|\bquarter page\b|\bsponsors?(?:hip)?\b|\bexpo\b|\bper post\b|\bmy followers\b/,
  /\bweb ?(?:site )?(?:re)?(?:design|develop|build)\w*|\bwebsites? (?:and|&) |\blanding pages?\b|\bapp develop\w*|\bweb (?:agency|studio|team)\b/,
  /\b(?:digital|online|email|sms|text|social media|content|influencer) (?:marketing|management|blasts?)\b|\bmarketing (?:agency|services?|solutions?|company)\b/,
  /\brank(?:ing|ings|ed)?\b[^.]{0,30}\b(?:google|search|higher)\b|\b(?:google|search)[^.]{0,20}\brank(?:ing|ings|s)?\b|\b(?:first|top) (?:page|spot)\b|\btop of google\b|\b(?:visitors|traffic) to your\b|\blisting is not\b|\bhigher on google\b|\byour google\b|\b(?:your|our|hurting your) rankings\b|\byour home ?page\b|\b(?:ios|android|mobile|ecommerce) apps?\b|\bdo-?follow\b/,
  /\bleads\b|\blead gen\w*|\b(?:more|new|extra|booked|qualified|additional) (?:\w+ )?(?:jobs|appointments|customers|clients|bookings|business)\b|\bjobs? (?:a|per) (?:month|week)\b|\b(?:boats|customers|clients) a month\b/,
  /\bai[- ](?:powered|receptionist|agents?|phone|voice|assistants?|chat ?bots?|booking|tools?|answering)\b|\bchat ?bots?\b|\bphone assistant\b|\bvirtual (?:assistant|receptionist)s?\b|\bautomations?\b|\bautomate (?:your|the)\b|\bmissed calls?\b|\banswering service\b/,
  /\b(?:business|merchant|working|equipment) (?:loans?|funding|capital|cash|credit|financing|line)\b|\bcash advance\b|\bfunding\b|\bpre-?approved\b|\b(?:payment|card) processing\b|\bprocessing fees\b|\bcash discount\b|\bfuel cards?\b|\bcustomer financing\b|\bbookkeeping\b|\bline of credit\b|\bcash flow\b|\b(?:cash or|we) financ(?:e|ing)\b|\bfree terminal\b|\bpayroll\b/,
  /\bcrypto\w*|\bbitcoin\b|\binvest(?:ment|ors?)\b|\bwholesale\b|\bbulk (?:pricing|order|discount)s?\b|\bdistribut(?:e|ors?)\b|\bmanufactur\w+\b|\bmoq\b|\bcatalog(?:ue)?\b|\bprice list\b|\bminimum order\b|\bdealer cost\b|\bstarter kit\b|\bwe export\b|\bliquidat\w+\b|\bblowout\b|\btelegram\b|\bdonation\b/,
  /\bstaffing\b|\boutsourc\w+\b|\bare you hiring\b|\brecruit\w*\b|\bw-?2 workers\b|\bmentorship\b|\bcoaching\b|\bfree training\b|\bfranchise\b|\bmy cv\b|\b(?:call|phone) answering\b|\bgps tracking\b|\binsurance guy\b/,
  /\b(?:buy|get|5[- ]star|five[- ]star|positive) (?:more )?(?:google )?reviews\b|\breview (?:management|service)\b|\b(?:video|reels?) (?:agency|editing|production)\b|\bexplainer video\b|\bdrone (?:video|footage|photo\w*)\b/,
  /\byard signs\b|\bkoozies\b|\bkeychains\b|\bvirtual proof\b|\byour logo\b|\bbillboards?\b|\b(?:make|design) (?:a )?logos?\b|\btruck magnets\b|\bvinyl wraps\b|\bcustom (?:hats|shirts|apparel|polos|merch)\b|\bbusiness cards\b|\bsend (?:me|us) your logo\b/,
  /\bp[aá]ginas? web\b|\bsitios? web\b|\bposicionamiento\b|\bmarketing digital\b|\bredes sociales\b|\bm[aá]s clientes\b|\bpr[eé]stamos?\b|\bcitas nuevas\b/,
);

// What someone who wants a boat cleaned asks for.
const WANTS = /\b(?:how much|what (?:do|would|does|is) (?:you|it|your|the) (?:charge|cost|price)|(?:get|send|give|have|for|want|like|need) (?:me |us )?an? (?:price|quote|estimate)|(?:need|want|like|get) (?:a|her|it|him|them|this|my|our|the) (?:[\w-]+ ){0,4}(?:detail\w*|clean\w*|wash\w*|wax\w*|scrub\w*|prep\w*|polish\w*|buffed|done|ready|spotless)|(?:need|looking for|want) (?:a|someone|somebody) (?:[\w-]+ ){0,2}(?:detailer|detail|to (?:detail|clean|wash|wax))|do you (?:guys )?(?:do|detail|clean|offer|come)|(?:\$ ?\d+|price) (?:per|a|by the) (?:foot|ft))\b/i;

// Talking to us as a business they want as a customer.
const AT_US = any(
  /\byour (?:(?:past|old|existing) )?(?:business|brand|competitors?|competition|customers?|clients?|online presence|social media|revenue|sales|bottom line|crew|team|technicians|industry|books|campaign|account|content|logo|recent statement)\b/,
  /\b(?:business|shop|company) owners?\b|\bowner operators?\b|\bdetailers\b|\bdetailing (?:business|compan|shop)\w*|\b(?:businesses|companies|shops) (?:like|such as) yours?\b|\b(?:local|small|service) (?:\w+ )?(?:businesses|companies)\b/,
  /\b(?:are you|is this|speak (?:to|with)|reach) the (?:business )?owner\b|\bwho (?:handles|is in charge|manages)\b|\byou(?:'re| are) (?:losing|missing|leaving|overpaying|paying more)\b|\bhow (?:you|are you|you guys are) (?:guys )?getting your\b|\bmarine (?:businesses|services)\b|\bfor detailers\b|\byour (?:jobs|vans?|phone|trouble|homepage|requirement)\b|\b(?:florida|home and marine) (?:businesses|services)\b|\bare you (?:still )?(?:overpaying|losing|missing|paying more)\b/,
  /\b(?:su|tu) (?:negocio|empresa|p[aá]gina)\b|\bnegocios\b/,
);

// The offer itself.
const OFFER = any(
  /\b(?:i|we)(?:'d| can| could| would|'ll| will| actually)?(?: love to| like to| be happy to| be glad to)? (?:help|build|create|design|offer|provide|generate|supply|set up|redesign)(?:s|ed)? (?:you|your|a free|businesses|companies|local|detail|small|service|owners|in)\b/,
  /\bwe (?:help|provide|offer|build|built|handle|distribute|supply|manufacture|specialize|design|sell|work with|finance)\b|\bi (?:help|rep|represent|specialize|offer|provide|shoot)\b|\bi do this for a living\b|\bi (?:can )?fix (?:that|this) for\b|\bfixes exactly that\b|\bi can (?:help|provide|get you)\b|\bcan i send\b|\bwant me to (?:send|have|set|build|make)\b|\bi set up\b|\bsend (?:you )?the (?:report|video|details)\b|\bran a (?:quick )?audit\b|\binterested\? *$/,
  /\bfree (?:audit|preview|demo|mock-?ups?|consultation|trial|samples?|report|analysis|strategy|website|video|training|terminal|shipping)\b|\b(?:try it|first (?:one|\w+ (?:is|are)))(?: is)? (?:free|on us)\b|\bno (?:obligation|strings|upfront|commitment)\b|\bwithout obligation\b|\bno cost to you\b|\bfree for \d+\b|\b(?:placement|onboarding|referral|setup) fee\b|\bcheck for more than\b|\b\d digit code\b|\b\d\d% off your\b|\bsee if you qualify\b|\bcomply\b|\bcompliance\b|\byour bank\b|\bpromotional credit\b|\bsend (?:you |over )?our rates\b/,
  /\b(?:15|10|20|30|five|ten|fifteen|quick)[- ]?(?:min(?:ute)?s?)?[- ](?:call|chat|demo|zoom)\b|\b(?:book|schedule|hop on|jump on|available for) (?:a|an) (?:quick |short |brief )?(?:call|demo|zoom|chat)\b|\b(?:10|15|20) (?:minutes|minutos)\b/,
  /\b(?:noticed|found|spotted|saw|seeing)\b[^.]{0,40}\b(?:error|issue|problem|mistake|bug|broken|missing|slow|outdated)s?\b[^.]{0,40}\b(?:site|website|page|listing|profile)\b|\b(?:your|the) (?:site|website|listing|profile|pages|form)\b[^.]{0,40}\b(?:error|issue|mistake|broken|outdated|slow|ages to load|could be better|isn't showing|not (?:showing|loading|verified))\b|\bhard to find\b/,
  /\b(?:our|my) (?:clients|agency|portfolio|platform|software|team of|members|program|catalog)\b|\bpartner(?:ship|ing)? (?:with you|opportunit)\w*|\bcollaborat\w+\b|\b(?:business )?proposal\b|\b(?:like to|want to|to) be featured\b|\b(?:video|web|marketing|seo|media) agency\b/,
  /\breaching out\b(?! to get| for a)|\bdear (?:team|sir|owner|business|madam|friend)\b|\bto whom it may concern\b|\bdecision maker\b|\bfollowing up on my (?:last|previous)\b|\bfinal notice\b/,
  /\$\s?[\d.,]+ (?:each|per(?! (?:foot|ft|boat))|an hour|a (?:month|pair|text|lead))\b|\b(?:penny|cents) a\b|\bonly \$|\bflat \$/,
  /\bofrecemos\b|\bofrezco\b|\bpodemos ayudar\w*|\b(?:le )?ayudamos\b|\bgarantizamos\b/,
);

const OPT_OUT = /\bunsubscribe\b|\bopt[- ]?out\b|\b(?:reply|respond|text|answer|write)\b[^.\n]{0,40}["“']?\b(?:stop|remove|no thanks)\b(?! (?:by|in|over|at|the|and|off))|\b(?:won'?t|not) hear from (?:me|us)\b|\bremove you from\b/i;
const LINK = /https?:|h t t p|www\.|\b[a-z0-9-]+(?:\.|\s?(?:\[\.\]|\(\.\)|\(dot\)|\[dot\]| dot )\s?)(?:com|net|org|io|co|ai|app|dev|agency|eu|info|biz|me|xyz|online|site|shop|store|tech|digital|studio|ly|gg)\b/i;
const BOAT_TALK = any(
  /\boxidation\b|\boxidized\b|\bgelcoat\b|\bhull\b|\bmildew\b|\bmold\b|\bwax\w*|\bwash\w*|\bteak\b|\bbarnacles?\b|\bwater ?spots?\b|\bwater ?line\b|\bsalt\b|\bcushions?\b|\bupholstery\b|\bcockpit\b|\bcabin\b|\brust\b|\bstains?\b|\bscuffs?\b|\bt-?top\b|\bhard ?top\b|\bbimini\b|\bchalky\b|\bpolish\w*|\bbuff\w*\b(?! bros)|\bcleaned\b|\bcleaning\b|\bclean\b|\bdetailed\b|\bbird (?:poop|droppings|mess)\b/,
  /\bmy (?:boat|husband|wife|dock|lift|slip)\b|\bour boat\b|\bthe boat\b|\b(?:on|at) (?:the|a|our) (?:dock|lift|slip|marina|trailer)\b|\bslip\b|\blimpi\w+\b|\blanchas?\b|\bbarco\b|\bbateau\b|\bnettoy\w+\b|\bboot\b|\breinig\w+\b/,
);

const BOAT_NAME = /\b(?:boats?|yachts?|house ?boats?|ponton|vessels?|skiff|pontoon|tritoon|sail\w*|catamaran|cat|trawler|center console|centre console|c\/?c|bow ?rider|deck ?boat|cruiser|cabin|runabout|flats|bay|jon|dinghy|tender|inflatable|rib|jet ?ski|wave ?runner|sea-?doo|pwc|ski|fishing|express|flybridge|sport ?fish\w*|bote|lancha|barco|velero|bateau|voilier|boot|segel\w*|\d{3,4}|ft|foot|footer|grady|boston whaler|whaler|sea ?ray|sea ?hunt|sea ?fox|sea ?pro|sea ?vee|robalo|mako|pursuit|scout|contender|yellowfin|regulator|everglades|cobia|pathfinder|maverick|hewes|key west|hurricane|bayliner|chaparral|cobalt|monterey|regal|crownline|four winns|formula|rinker|larson|glastron|stingray|tahoe|tracker|ranger|nitro|lund|alumacraft|lowe|crestliner|bennington|harris|godfrey|avalon|manitou|barletta|sylvan|premier|berkshire|starcraft|malibu|mastercraft|nautique|axis|tige|supra|moomba|centurion|jupiter|intrepid|invincible|freeman|midnight express|cigarette|donzi|fountain|nor-?tech|statement|blackfin|bertram|hatteras|viking|cabo|luhrs|albemarle|tiara|azimut|sunseeker|princess|ferretti|riva|beneteau|jeanneau|catalina|hunter|island packet|lagoon|leopard|fountaine|grand banks|sabre|back cove|hinckley|mjm|ranger tugs|cutwater|nordic|carver|meridian|silverton|cruisers|maxum|wellcraft|sundance|carolina skiff|tidewater|sportsman|blackjack|nauticstar|bulls bay|edgewater|triton|century|proline|pro-line|angler|trophy|aquasport|dusky|parker|may-?craft|c-?hawk|blue ?wave|shearwater|hells bay|beavertail|action craft|east cape|zodiac|brig|highfield|novurania|chris[- ]craft|yamaha|scarab|vandutch|axopar|aquila|world cat|glacier bay|ocean alexander|duffy|albin|gibson|princecraft|doral|legend|campion|thunder ?craft|launch|twin vee|prestige|galeon|absolute|marquis|sea)\b/i;

const count = (re, s) => new Set((s.match(re) || []).map((m) => m.toLowerCase())).size;

/* { score, pitch }. The note carries most of it; name and boat are read too, since links get typed there. */
export function readPitch({ name = '', notes = '', boats = [], phone = '', photos = 0 }) {
  const fields = `${name}\n${boats.map((b) => b.makeModel).join('\n')}`;
  const text = `${fields}\n${notes}`.normalize('NFKC').replace(/[’‘`]/g, "'").replace(/[\u200b-\u200f\u2060\ufeff]/g, '').replace(/\s+/g, ' ').slice(0, 6000);
  const sells = Math.min(3, count(GOODS, text)) * 2;
  const offers = Math.min(2, count(OFFER, text)) * 2;
  const model = boats.map((b) => b.makeModel).join(' ');
  const score = sells + offers
    + Math.min(2, count(AT_US, text))
    + (OPT_OUT.test(text) ? 4 : 0)
    + (LINK.test(name) ? 5 : LINK.test(fields) ? 2 : /(?:boat|yacht|marin)[\w-]*\.[a-z]/i.test(notes) ? 1 : LINK.test(notes) ? 2 : 0)
    + (BOAT_NAME.test(model) ? 0 : 1)
    + (/\$ ?\d|\d ?\$/.test(notes) ? 1 : 0)
    + (phone.startsWith('+') && !phone.startsWith('+1') ? 0.5 : 0)
    - Math.min(2, count(BOAT_TALK, notes))
    - (WANTS.test(notes) ? 1 : 0)
    - (photos ? 1 : 0);
  return { score, pitch: score >= 3 };
}
