// Eigener Einstieg: rechnet nur dieses Video, ohne die Daten der anderen Videos (src/index.ts braucht alle).
import { Composition, registerRoot } from "remotion";
import { BREITE, FPS } from "../vorlage/stil";
import { MASSE, Stand365Video, T } from "./Video";

registerRoot(() => (
  <>
    <Composition id="Stand365Video" component={Stand365Video} durationInFrames={T.ende} fps={FPS} width={BREITE} height={MASSE.vier.h} />
    <Composition id="Stand365Hoch" component={Stand365Video} durationInFrames={T.ende} fps={FPS} width={BREITE} height={MASSE.hoch.h} defaultProps={{ format: "hoch" as const }} />
  </>
));
