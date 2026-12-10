import React from 'react';
import {Composition} from 'remotion';
import {Demo} from './Demo';
import {Monument3D} from './Monument3D';
export const Root: React.FC = () => (
  <>
    <Composition id="BrandDemo" component={Demo} durationInFrames={210} fps={30} width={1080} height={1920} />
    <Composition id="Monument3D" component={Monument3D} durationInFrames={240} fps={30} width={1080} height={1920} />
  </>
);
