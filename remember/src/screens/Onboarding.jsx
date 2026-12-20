// PLACEHOLDER (owned by the animation agent).
import { update } from '../store.js';
import { Button } from '../components/ui.jsx';
export default function Onboarding() {
  return <div className="screen"><div className="screen-body"><h1>REMEMBER</h1>
    <Button onClick={() => update((s) => { s.profile.onboarded = true; s.profile.createdAt = new Date().toISOString(); })}>Begin</Button></div></div>;
}
