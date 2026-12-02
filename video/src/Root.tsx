import React from 'react';
import {Composition, Folder} from 'remotion';
import {LOCALES} from './i18n';
import {FPS} from './theme';
import {Survey, SURVEY_FRAMES} from './videos/Survey';
import {WhoFirst, WHO_FIRST_FRAMES} from './videos/WhoFirst';
import {OneMinute, ONE_MINUTE_FRAMES} from './videos/OneMinute';

const VIDEOS = [
  {id: 'Survey', component: Survey, frames: SURVEY_FRAMES},
  {id: 'WhoFirst', component: WhoFirst, frames: WHO_FIRST_FRAMES},
  {id: 'OneMinute', component: OneMinute, frames: ONE_MINUTE_FRAMES},
];

const FORMATS = [
  {id: 'Vertical', width: 1080, height: 1920}, // Reels / TikTok / Shorts / Status
  {id: 'Square', width: 1080, height: 1080}, // feed posts
  {id: 'Landscape', width: 1920, height: 1080}, // YouTube / website
];

/** Every video × every language in ../locales × every format: e.g. "Survey-he-Vertical". */
export const RemotionRoot: React.FC = () => (
  <>
    {Object.keys(LOCALES).map((lang) => (
      <Folder key={lang} name={`lang-${lang}`}>
        {VIDEOS.flatMap((v) =>
          FORMATS.map((f) => (
            <Composition
              key={`${v.id}-${lang}-${f.id}`}
              id={`${v.id}-${lang}-${f.id}`}
              component={v.component}
              durationInFrames={v.frames}
              fps={FPS}
              width={f.width}
              height={f.height}
              defaultProps={{lang}}
            />
          )),
        )}
      </Folder>
    ))}
  </>
);
