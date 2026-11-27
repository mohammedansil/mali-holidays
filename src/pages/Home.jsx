import Hero from '../sections/Hero.jsx';
import Manifesto from '../sections/Manifesto.jsx';
import Matcher from '../sections/Matcher.jsx';
import Fleet from '../sections/Fleet.jsx';
import Inside from '../sections/Inside.jsx';
import RouteMap from '../sections/RouteMap.jsx';
import Seasons from '../sections/Seasons.jsx';
import Trips from '../sections/Trips.jsx';
import Gallery from '../sections/Gallery.jsx';
import Trust from '../sections/Trust.jsx';

export default function Home({ ready }) {
  return (
    <>
      <Hero ready={ready} />
      <Manifesto />
      <Matcher />
      <Fleet />
      <Inside />
      <RouteMap />
      <Seasons />
      <Trips />
      <Gallery />
      <Trust />
    </>
  );
}
