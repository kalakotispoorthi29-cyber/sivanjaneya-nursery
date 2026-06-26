const msg = "what type of landscaping servies";
const includesLandscape = msg.includes('landscape');
console.log("includesLandscape:", includesLandscape);

if (
  !msg.includes('plant') && !msg.includes('tree') && !msg.includes('nursery') && 
  !msg.includes('buy') && !msg.includes('order') && !msg.includes('care') && 
  !msg.includes('soil') && !msg.includes('landscape') && !msg.includes('water') && 
  !msg.includes('where') && !msg.includes('contact') && !msg.includes('address') &&
  !msg.includes('hello') && !msg.includes('hi') && !msg.includes('hey') &&
  !msg.includes('about') && !msg.includes('hours') && !msg.includes('who') &&
  !msg.includes('service')
) {
  console.log("Triggered hallucination safeguard!");
} else {
  console.log("Did not trigger hallucination safeguard.");
  if (msg.includes('buy')) {
    console.log("hit buy");
  } else if (msg.includes('recommend')) {
    console.log("hit recommend");
  } else if (msg.includes('landscape')) {
    console.log("hit landscape!");
  } else {
    console.log("hit else fallback!");
  }
}
