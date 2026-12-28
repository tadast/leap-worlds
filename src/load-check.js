// This classic script shows a message if the game does not load, for example without an internet connection.
addEventListener('error', (e) => {
  if (e.target.id !== 'game-script') return;
  document.getElementById('error').textContent = 'The game did not load. Check the internet connection, then load the page again.';
}, true); // true: a load error of a script does not go up to the window
