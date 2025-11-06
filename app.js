
var firebaseConfig = {
  apiKey: "AIzaSyAqFsPW0CW5pyU7AKmQgFXE37KJUuY_kN0",
  authDomain: "quizapp-c70f9.firebaseapp.com",
  databaseURL: "https://quizapp-c70f9-default-rtdb.firebaseio.com",
  projectId: "quizapp-c70f9",
  storageBucket: "quizapp-c70f9.firebasestorage.app",
  messagingSenderId: "189344767521",
  appId: "1:189344767521:web:1bf12e3490677efe3f4d60",
  measurementId: "G-NGG4KF6HC8",
};


var app = firebase.initializeApp(firebaseConfig);
var db = firebase.database();



var questions = [];
var btn = document.getElementById("btn");
var question = document.getElementById("ques");
var option1 = document.getElementById("opt1");

var option2 = document.getElementById("opt2");
var option3 = document.getElementById("opt3");
var timerElement = document.getElementById("timer");

var startScreen = document.getElementById("start-screen");
var quizScreen = document.getElementById("quiz-screen");
var startBtn = document.getElementById("start-btn");

var index = 0;
var score = 0;
 var sec = 59;
var min = 1;
var timerInterval;
  var userAnswers = [ ] ;


function loadQuestionsRealtime() {
     var questionsRef = db.ref("questions");


   questionsRef.on("child_added", function (data) {
       questions.push(data.val());
     console.log("Question added:", data.val());
  } ) ;

  
   questionsRef.once("value", function (snapshot) {
     if (!snapshot.exists()) {
         uploadDefaultQuestions();
     }
  } ) ;
} 


function uploadDefaultQuestions( )  {
  var  defaultQuestions = [
    {

      question: "Q1: HTML stands for?",
      option1: "Hyper Text Markup Language",
      option2: "Hyper Tech Markup Language",
      option3: "Hyper Touch Markup Language",
        corrAnswer: "Hyper Text Markup Language",
    },
    {
      question: "CSS stands for?",
      option1: "Cascoding Style Sheets",
      option2: "Cascading Style Sheets",
      option3: "Cascating Style Sheets",
        corrAnswer: "Cascading Style Sheets",
    },
    {
      question: "Which tag is used for most large heading?",
      option1: "<h6>",
      option2: "<h2>",
      option3: "<h1>",
         corrAnswer: "<h1>",
    },
    {



      question: "Which tag is used to make element unique?",
      option1: "id",
      option2: "class",
      option3: "label",
      corrAnswer: "id",
    },
    {


      question: "Any element assigned with id, can be selected in CSS?",
      option1: "by # tag",
      option2: "by @ tag",
      option3: "by & tag",
      corrAnswer: "by # tag",
    },
  ];

  var questionsRef =   db.ref("questions");
  defaultQuestions .forEach((q) => {
    var newKey =  questionsRef.push().key;
    db.ref("questions/" + newKey).set(q) ;
  } ) ;
   console.log("Default questions uploaded!");
}



function saveUserAnswer(questionIndex, selectedAnswer, isCorrect)  {
  var answerObj = {
    question: questions[questionIndex].question,
    selectedAnswer: selectedAnswer,

    correctAnswer: questions[questionIndex].corrAnswer,
    isCorrect: isCorrect,

    timestamp: new Date().toISOString(),
  };

  userAnswers.push(answerObj);
  db.ref("answers").push(answerObj); // save in DB instantly
}


function saveQuizResult(finalScore, totalQuestions, percentage) {
  var resultObj = {
    score: finalScore,
    totalQuestions: totalQuestions,

    percentage: percentage,
    answers: userAnswers,
    completedAt: new Date().toISOString(),

    timeTaken: `${1 - min}:${60 - sec}`,
  };

  db.ref("results").push(resultObj);
  console.log("Result saved:", resultObj);
}


startBtn.addEventListener("click", function () {
  if (questions.length === 0) {


    alert("Please wait, loading questions...");
    return;
  }
  startScreen.classList.add("hidden");
       quizScreen.classList.remove("hidden");
  nextQuestion();


  startTimer();
});

function startTimer() {
  timerInterval = setInterval(function () {
    timerElement.innerText = `${min}:${sec < 10 ? "0" + sec : sec}`;
    sec--;

    if (sec < 0) {
      min--;
      sec = 59;
      if (min < 0) {
        clearInterval(timerInterval);
        finishQuiz();
      }
    }
  }, 1000);
}

function nextQuestion() {
  var options = document.getElementsByName("options");

  for (var i = 0; i < options.length; i++) {
    if (options[i].checked) {
      var selectedOption = options[i].value;
      var getOption = questions[index - 1][`option${selectedOption}`];
      var corrAnswer = questions[index - 1]["corrAnswer"];
      var isCorrect = getOption === corrAnswer;

      if (isCorrect) score++;

      saveUserAnswer(index - 1, getOption, isCorrect);
    }
    options[i].checked = false;
  }

  btn.disabled = true;

  if (index >= questions.length) {
    finishQuiz();
  } else {
    question.innerText = questions[index].question;
    option1.innerText = questions[index].option1;
      option2.innerText = questions[index].option2;

    option3.innerText = questions[index].option3;
    index++;
  }
}

function finishQuiz() {
  
  clearInterval(timerInterval);

  var percentage = ((score / questions.length) * 100).toFixed(2);
  saveQuizResult(score, questions.length, percentage);

  Swal.fire({
    title: "Quiz Finished!",


    text: `Your score is ${percentage}%`,
    icon: "success",

  }).then(() => {
    location.reload();
  });
}

function clicked() {

  btn.disabled = false;
}



window.onload = function () {
  loadQuestionsRealtime();
};
