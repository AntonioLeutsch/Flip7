<script>
  import Sheet from './Sheet.svelte';
  import Card from './Card.svelte';
  let { onclose } = $props();
</script>

<Sheet title="So geht Flip 7" {onclose}>
  <div class="rules">
    <p>Sammle Runde für Runde Punkte. Sobald am Ende einer Runde jemand 200 erreicht, gewinnt die höchste Punktzahl.</p>
    <h3>Dein Zug</h3>
    <p>Alle starten mit einer offenen Karte. Dann entscheidest du jedes Mal: <strong>Karte ziehen</strong> oder <strong>passen</strong> und die Punkte sichern. Ziehst du eine Zahl, die du schon hast, bist du raus und bekommst in dieser Runde 0 Punkte.</p>
    <p>Jede Zahl gibt es so oft, wie sie wert ist: zwölf Zwölfer, elf Elfer, bis zu einer Eins. Dazu kommt eine Null.</p>
    <h3>Flip 7</h3>
    <p>Mit sieben verschiedenen Zahlen endet die Runde sofort, und du bekommst 15 Punkte extra. Sonderkarten zählen nicht zu den sieben.</p>
    <h3>Sonderkarten</h3>
    <dl>
      <dt><Card card="freeze" /></dt><dd><strong>Freeze.</strong> Wer sie bekommt, sichert seine Punkte und scheidet aus der Runde aus.</dd>
      <dt><Card card="flip3" /></dt><dd><strong>Flip Three.</strong> Wer sie bekommt, muss drei Karten ziehen. Weitere Freeze oder Flip Three gelten erst danach.</dd>
      <dt><Card card="chance" /></dt><dd><strong>Second Chance.</strong> Rettet dich einmal vor einer doppelten Zahl. Du darfst nur eine haben, eine zweite verschenkst du. Am Rundenende verfällt sie.</dd>
      <dt><Card card="+8" /></dt><dd><strong>Bonus.</strong> +2 bis +10 kommen am Ende dazu.</dd>
      <dt><Card card="x2" /></dt><dd><strong>Verdoppler.</strong> Verdoppelt deine Zahlen, bevor Boni dazukommen.</dd>
    </dl>
    <p>Freeze und Flip Three darfst du jedem geben, der noch im Spiel ist, auch dir selbst.</p>
    <h3>Tastatur</h3>
    <p>Leertaste zieht eine Karte, P passt.</p>
  </div>
</Sheet>
