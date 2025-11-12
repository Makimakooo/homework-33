const { src, dest, watch, series, parallel } = require('gulp');
const gulpSass = require('gulp-sass');
const dartSass = require('sass');
const sass = gulpSass(dartSass);
const sourcemaps = require('gulp-sourcemaps');
const rename = require('gulp-rename');
const plumber = require('gulp-plumber');
const notify = require('gulp-notify');
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');
const cssnano = require('cssnano');
const gcmq = require('gulp-group-css-media-queries');
const browserSync = require('browser-sync').create();
const { deleteAsync } = require('del');
const paths = {
  html: {
    src: 'src/**/*.html',
    dest: 'dist/',
  },
  scss: {
    src: 'src/scss/main.scss',
    watch: 'src/scss/**/*.scss',
    dest: 'dist/css/',
  },
  js: {
    src: 'src/js/**/*.js',
    dest: 'dist/js/',
  },
  img: {
    src: 'src/img/**/*.*',
    dest: 'dist/img/',
  },
};

// HTML
function htmlTask() {
  return src(paths.html.src).pipe(dest(paths.html.dest)).pipe(browserSync.stream());
}

// SCSS → CSS (expanded + .min, sourcemaps, автопрефікси, групування MQ)
function stylesTask() {
  return src(paths.scss.src)
    .pipe(
      plumber({
        errorHandler: notify.onError({
          title: 'SCSS Error',
          message: '<%= error.message %>',
        }),
      })
    )
    .pipe(sass({ outputStyle: 'expanded' }))
    .pipe(gcmq())
    .pipe(postcss([autoprefixer()]))
    .pipe(dest(paths.scss.dest)) // збережемо форматований (expanded) CSS
    .pipe(postcss([cssnano()])) // мінімізуємо
    .pipe(rename({ suffix: '.min' }))
    .pipe(dest(paths.scss.dest))
    .pipe(browserSync.stream());
}

// JS (поки просто копіюємо; за потреби додайте бандлер/транслятор)
function scriptsTask() {
  return src(paths.js.src).pipe(dest(paths.js.dest)).pipe(browserSync.stream());
}

// Images (просте копіювання; можна підключити оптимізацію окремо)
function imagesTask() {
  return src(paths.img.src).pipe(dest(paths.img.dest)).pipe(browserSync.stream());
}

function cleanTask() {
  return deleteAsync(['dist']);
}

function serveTask() {
  browserSync.init({
    server: {
      baseDir: 'dist',
    },
    open: false,
    notify: false,
  });

  watch(paths.html.src, htmlTask);
  watch(paths.scss.watch, stylesTask);
  watch(paths.js.src, scriptsTask);
  watch(paths.img.src, imagesTask);
}

const build = series(cleanTask, parallel(htmlTask, stylesTask, scriptsTask, imagesTask));
const dev = series(build, serveTask);

exports.build = build;
exports.default = dev;