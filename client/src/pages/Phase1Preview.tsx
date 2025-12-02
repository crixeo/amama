import { CommandLink } from '@/components/CommandLink';

export default function Phase1Preview() {
  return (
    <CommandLink
      turn="1/8"
      phase="1/10"
      politicalCapital={460}
      label="COMMAND LINK"
      subject="AMERICAN EMBASSY SEIZED IN TEHRAN"
      clearance="TOP SECRET"
      baton="BATON FIREFLY: Message Decrypted"
      message={`Good evening, Mr. President. This is not a drill. This is a declaration of war against American sovereignty, broadcast live to a watching world.

At 10:30 AM Tehran time, the United States Embassy was stormed. Sixty-six Americans are now hostages. The perpetrators demand the return of the deposed Shah for trial. Ayatollah Khomeini has endorsed the takeover, calling our embassy a "den of spies."

This is the consequence of a quarter-century of resentment, ignited by your decision to admit the Shah for medical treatment. The world is watching. The media narrative is being written in real-time: America held hostage.

Your options are limited and dangerous. This is your Cuban Missile Crisis. The clock is ticking.`}
      autoStart={false}
    />
  );
}
