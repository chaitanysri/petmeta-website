import ReviewConsole from '../../components/business/ReviewConsole';
export const metadata={title:'PetMeta admin',robots:{index:false,follow:false}};
/** PetMeta team only: approve or reject partner businesses and their listings. Needs the petmetaAdmin permission. */
export default function AdminPage(){return <ReviewConsole/>;}
