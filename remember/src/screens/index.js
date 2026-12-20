// Screen registry: name -> component. go('name', params) opens it. Each screen receives { params }.
import Home from './Home.jsx';
import Practice from './Practice.jsx';
import Transform from './Transform.jsx';
import Journal from './Journal.jsx';
import Insights from './Insights.jsx';
import Triggered from './Triggered.jsx';
import Mirror from './Mirror.jsx';
import Checkin from './Checkin.jsx';
import FiveAs from './FiveAs.jsx';
import Simulator from './Simulator.jsx';
import Meditations from './Meditations.jsx';
import MeditationPlayer from './MeditationPlayer.jsx';
import Declaration from './Declaration.jsx';
import Remember from './Remember.jsx';
import Program from './Program.jsx';
import ProgramDay from './ProgramDay.jsx';
import Learn from './Learn.jsx';
import Companions from './Companions.jsx';
import Companion from './Companion.jsx';
import Council from './Council.jsx';
import Schedule from './Schedule.jsx';
import Settings from './Settings.jsx';
import JournalEdit from './JournalEdit.jsx';
import JournalEntry from './JournalEntry.jsx';

export const ROOTS = { home: Home, practice: Practice, transform: Transform, journal: Journal, insights: Insights };

export const SCREENS = {
  triggered: Triggered,       // params: { mode?: 'quick'|'deep' }
  mirror: Mirror,             // Relationship Mirror
  checkin: Checkin,           // params: { id: 'awareness'|'inventory'|'control'|'evening', slotId? }
  fiveas: FiveAs,             // The Five A's
  simulator: Simulator,       // Consciousness Simulator
  meditations: Meditations,   // list
  meditation: MeditationPlayer, // params: { id, length: 'short'|'extended', slotId? }
  declaration: Declaration,
  remember: Remember,         // "Remember Who I Am"
  program: Program,           // 30-day overview
  programDay: ProgramDay,     // params: { day }
  learn: Learn,               // params: { section?, item? }
  companions: Companions,
  companion: Companion,       // params: { id }
  council: Council,
  schedule: Schedule,
  settings: Settings,
  journalEdit: JournalEdit,   // params: { id? , prefill? }
  journalEntry: JournalEntry, // params: { id }
};
