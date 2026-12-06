<?php

final class CaroYCuervoHooks {
    public static function onBeforePageDisplay( $out, $skin ) {
        if ( $skin->getSkinName() === 'vector-2022' ) {
            $out->addModules( 'ext.caroYCuervo.header' );
        }
    }
}
