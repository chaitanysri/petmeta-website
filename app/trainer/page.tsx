import SitePage from '@/components/SitePage';
import TrainerDashboard from '@/components/TrainerDashboard';
import '../trainer.css';

export const metadata={title:'Trainer dashboard | PetMeta',robots:{index:false,follow:false}};

export default function Page(){
  return <SitePage><main className="tr-page"><TrainerDashboard/></main></SitePage>;
}
