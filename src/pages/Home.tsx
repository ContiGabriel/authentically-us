import { HomeIntro } from '../theme/homeStyles';
import { About } from './home/About';
import { Hero } from './home/Hero';
import { Pillars } from './home/Pillars';
import { Resources } from './home/Resources';
import { Support } from './home/Support';
import { Welcome } from './home/Welcome';

export const Home = () => (
  <>
    <Hero />
    <HomeIntro>
      <Pillars />
      <Welcome />
      <Support />
    </HomeIntro>
    <About />
    <Resources />
  </>
);
