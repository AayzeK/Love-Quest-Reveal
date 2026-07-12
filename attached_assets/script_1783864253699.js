function checkAnswer(pageNumber, isCorrect) {
    if(isCorrect) {
        alert("Correct! You got a star!");
        nextPage(pageNumber + 1);
    } else {
        alert("Not quite! Try again.");
    }
}

function nextPage(num) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('page' + num).classList.add('active');
}