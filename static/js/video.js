
const videos = [
    "static/something-aint-right-about-this-guy-ascii.mp4",
     "static/asci_something.mp4"];

let currentVideo = 0;

const video = document.getElementById("video-background");

video.preload = "auto";

function playNextVideo() {

    video.src = videos[currentVideo];

    video.play();

    currentVideo = (currentVideo + 1) % videos.length;

}

video.addEventListener("ended", playNextVideo);

playNextVideo();